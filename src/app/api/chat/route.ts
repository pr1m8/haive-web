import { createClient } from "@/utils/supabase/server";
import { z } from "zod";
import { NextRequest } from "next/server";

// Input validation schema
const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant", "system"]),
    content: z.string().max(10000) // 10k char limit per message
  })).max(50), // Max 50 messages per request
  model: z.string().regex(/^(gpt-|claude-)/),
  threadId: z.string().uuid().optional()
});

// Rate limiting (simple in-memory, use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(userId);
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + 60000 }); // 1 minute window
    return true;
  }
  
  if (userLimit.count >= 10) { // 10 requests per minute
    return false;
  }
  
  userLimit.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Parse and validate input
    const body = await req.json();
    const validationResult = chatRequestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return new Response(
        JSON.stringify({ error: "Invalid input", details: validationResult.error.errors }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    
    const { messages, model, threadId } = validationResult.data;

    // Get user from Supabase for authentication
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Rate limiting check (disabled in development)
    if (process.env.NODE_ENV === 'production' && !checkRateLimit(session.user.id)) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("[Chat API] Request received:", { 
      model, 
      threadId, 
      messageCount: messages.length,
      userId: session.user.id 
    });

    // Extract the last user message
    const lastUserMessage = messages.filter((m) => m.role === "user").pop();
    if (!lastUserMessage) {
      return new Response(
        JSON.stringify({ error: "No user message found" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get Haive API URL with dev/prod fallbacks
    const HAIVE_API_URL = process.env.HAIVE_API_URL || 
      (process.env.NODE_ENV === 'development' ? "http://192.168.2.13:8000" : null);
    
    if (!HAIVE_API_URL) {
      return new Response(
        JSON.stringify({ error: "Backend service not configured for production" }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    // Format messages for Haive API
    const formattedMessages = messages.map((msg) => ({
      role: msg.role,
      content: msg.content
    }));

    // Determine provider and model based on the selected model
    let provider = "azure";
    let actualModel = model;
    
    if (model.startsWith("gpt-")) {
      provider = "azure";
      actualModel = model === "gpt-4o" ? "gpt-4o" : model;
    } else if (model.startsWith("claude-")) {
      provider = "anthropic";
      actualModel = model;
    }

    // Build system prompt from message history
    let systemPrompt = "You are a helpful AI assistant.";
    const systemMessage = messages.find((m: any) => m.role === "system");
    if (systemMessage) {
      systemPrompt = typeof systemMessage.content === 'string' 
        ? systemMessage.content 
        : systemMessage.content[0]?.text || systemPrompt;
    }

    // Log the exact request we're making - match the working format from API tester
    const requestBody = {
      model: actualModel,
      provider: provider,
      system_prompt: systemPrompt,
      temperature: 0.7,
      tools: [],
      max_tokens: 1024,
      stream: false  // Start with non-streaming to test
    };
    
    console.log("[Chat API] Request URL:", `${HAIVE_API_URL}/api/llm/generate?query=${encodeURIComponent(lastUserMessage.content)}`);
    console.log("[Chat API] Request body:", JSON.stringify(requestBody, null, 2));
    
    // Try without Bearer token first - the backend might handle auth differently
    console.log("[Chat API] Attempting to call Haive backend without auth header...");
    
    // Call Haive backend
    let response = await fetch(`${HAIVE_API_URL}/api/llm/generate?query=${encodeURIComponent(lastUserMessage.content)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    // If that fails with 401, try with the Bearer token (which works in API tester)
    if (response.status === 401) {
      console.log("[Chat API] Got 401, retrying with Bearer token...");
      
      // Try with Bearer token - use exact same format as API tester
      response = await fetch(`${HAIVE_API_URL}/api/llm/generate?query=${encodeURIComponent(lastUserMessage.content)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(requestBody),
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Chat API] Haive backend error:", response.status, errorText);
      
      // If auth fails, provide a mock response for development
      if (response.status === 401 && process.env.NODE_ENV === 'development') {
        console.log("[Chat API] Auth failed, using mock response for development");
        
        // Create a mock streaming response
        const encoder = new TextEncoder();
        const mockStream = new ReadableStream({
          async start(controller) {
            const mockMessage = "I'm currently unable to connect to the Haive backend due to authentication issues. " +
              "This is a mock response for development. To fix this:\n\n" +
              "1. Check that the Haive backend is running at " + HAIVE_API_URL + "\n" +
              "2. Verify authentication is properly configured\n" +
              "3. Try using the API Tester tab to test the endpoint directly\n\n" +
              "Your message was: " + lastUserMessage.content;
            
            // Send message in chunks to simulate streaming
            const words = mockMessage.split(' ');
            for (let i = 0; i < words.length; i++) {
              const chunk = `data: ${JSON.stringify({
                type: "text-delta",
                textDelta: words[i] + ' '
              })}\n\n`;
              controller.enqueue(encoder.encode(chunk));
              await new Promise(resolve => setTimeout(resolve, 50)); // Small delay
            }
            
            // Send finish event
            const finishChunk = `data: ${JSON.stringify({
              type: "finish",
              finishReason: "stop",
              usage: { promptTokens: 0, completionTokens: 0 }
            })}\n\n`;
            controller.enqueue(encoder.encode(finishChunk));
            controller.close();
          }
        });
        
        return new Response(mockStream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
          },
        });
      }
      
      return new Response(
        JSON.stringify({ 
          error: "Failed to get response from Haive backend",
          status: response.status,
          details: errorText
        }),
        { 
          status: response.status, 
          headers: { "Content-Type": "application/json" } 
        }
      );
    }

    // Parse the non-streaming response
    const responseData = await response.json();
    console.log("[Chat API] Response from Haive:", responseData);

    // Convert non-streaming response to streaming format for Vercel AI SDK
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // The Vercel AI SDK expects a specific format for streaming responses
          // Each message should be on a single line starting with a number and colon
          
          // Send the text content
          const textContent = responseData.response || responseData.content || "";
          const textChunk = `0:"${textContent.replace(/"/g, '\\"')}"\n`;
          controller.enqueue(encoder.encode(textChunk));
          
          // Send finish reason
          const finishChunk = `e:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0}}\n`;
          controller.enqueue(encoder.encode(finishChunk));
          
          controller.close();
        } catch (error) {
          console.error("[Chat API] Stream conversion error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Vercel-AI-Data-Stream": "v1",
      },
    });
  } catch (error) {
    console.error("[Chat API] Error:", error);
    return new Response(
      JSON.stringify({ 
        error: "Failed to process chat request",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
"use client";
import { useCallback, useEffect, useState, useRef } from "react";
import type { Attachment, Message } from "ai";
import useSWR, { useSWRConfig } from "swr";
import { createClient } from "@/utils/supabase/client";
import { ChatHeader } from "@/components/chat/chat-header";
import { Block } from "./block";
import { MultimodalInput } from "./multimodal-input";
import { Messages } from "./messages";
import type { VisibilityType } from "./visibility-selector";
import { useBlockSelector } from "@/hooks/chat/use-block";
import { fetcher } from "@/lib/chat/utils";
import type { Vote } from "@/lib/chat/db/types";
import { PromptSuggestions } from "@/components/chat/prompt-suggestions";
import { toast } from "sonner";

// Define types for agent interactions
type AgentThought = {
  thought: string;
  sources?: string[];
};

type AgentField = {
  type: string;
  value: string;
};

type AgentArtifact = {
  type: string;
  content: any;
};

type AgentState = {
  summary?: string;
  index?: number;
  contents?: string[];
  [key: string]: any;
};

type AgentStreamEvent = {
  type: string;
  field?: string;
  content?: string;
  writes?: Record<string, any>;
  step?: number;
  thread_id?: string;
  state?: AgentState;
  thinking?: AgentThought;
  artifacts?: Record<string, AgentArtifact>;
};

export type AgentType =
  | "chat_agent"
  | "summarizer_agent"
  | "code_agent"
  | "data_agent";

export function AgentIntegratedChat({
  id,
  initialMessages,
  selectedModelId,
  selectedVisibilityType,
  isReadonly,
}: {
  id: string;
  initialMessages: Array<Message>;
  selectedModelId: string;
  selectedVisibilityType: VisibilityType;
  isReadonly: boolean;
}) {
  const [messages, setMessages] = useState<Array<Message>>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const { mutate } = useSWRConfig();
  const { data: votes } = useSWR<Array<Vote>>(
    `/api/chat/vote?threadId=${id}`,
    fetcher,
  );
  const [attachments, setAttachments] = useState<Array<Attachment>>([]);
  const isBlockVisible = useBlockSelector((state) => state.isVisible);
  const supabase = createClient();

  // Agent-specific state
  const [selectedAgent, setSelectedAgent] = useState<AgentType>("chat_agent");
  const [agentThoughts, setAgentThoughts] = useState<string>("");
  const [showThinking, setShowThinking] = useState<boolean>(false);
  const [agentState, setAgentState] = useState<AgentState>({});
  const [agentArtifacts, setAgentArtifacts] = useState<
    Record<string, AgentArtifact>
  >({});

  // Request and response refs for debugging
  const lastRequestRef = useRef<any>(null);
  const responseSummaryRef = useRef<string>("");

  // Connect to WebSocket when component loads
  useEffect(() => {
    // Load messages from Supabase when component mounts
    const loadMessages = async () => {
      try {
        // Attempt to load existing messages from Supabase
        const { data: storedMessages, error } = await supabase
          .from("chat_messages")
          .select("*")
          .eq("thread_id", id)
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Error loading messages from Supabase:", error);
        } else if (storedMessages && storedMessages.length > 0) {
          // Format messages for the chat interface
          const formattedMessages = storedMessages.map((msg) => ({
            id: msg.id,
            role: msg.role as "user" | "assistant" | "system",
            content: msg.content,
          }));

          setMessages(formattedMessages);
        }

        // Set up WebSocket connection
        const websocket = new WebSocket(`ws://192.168.2.13:8000/ws/chat/${id}`);

        websocket.onopen = () => {
          console.log(`WebSocket connected for thread ${id}`);
        };

        websocket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("WS data:", data);

            handleWebSocketMessage(data);
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        };

        websocket.onerror = (error) => {
          console.error("WebSocket error:", error);
          toast.error("Connection error. Please try again.");
        };

        setWs(websocket);
        return () => websocket.close();
      } catch (error) {
        console.error("Error in loadMessages:", error);
      }
    };

    loadMessages();
  }, [id, supabase]);

  // Process WebSocket messages from the agent
  const handleWebSocketMessage = (data: AgentStreamEvent) => {
    // Handle different message types
    switch (data.type) {
      case "system":
        // System messages (like connection status)
        console.log("System message:", data.content);
        break;

      case "agent_state":
        // Update agent state
        if (data.state) {
          setAgentState((prev) => ({ ...prev, ...data.state }));
        }
        break;

      case "thinking":
      case "thought":
        // Update thinking/reasoning process
        if (data.content) {
          setAgentThoughts((prev) => prev + data.content + "\n");
        } else if (data.thinking?.thought) {
          setAgentThoughts((prev) => prev + data.thinking.thought + "\n");
        }
        break;

      case "step":
        // Process step event - contains write operations to state properties
        if (data.writes) {
          // Extract and process any fields that were written
          Object.entries(data.writes).forEach(([nodeName, values]) => {
            // Update agent state with the values
            setAgentState((prev) => ({ ...prev, ...values }));

            // If there's a summary field, this might be our final output
            if ("summary" in values) {
              responseSummaryRef.current = values.summary as string;
            }
          });
        }
        break;

      case "message":
        // Handle complete message
        const newMessage: Message = {
          id: data.id || `msg-${Date.now()}`,
          role: data.role || "assistant",
          content:
            data.content ||
            responseSummaryRef.current ||
            "The agent has processed your request.",
        };

        setMessages((prev) => [...prev, newMessage]);
        setIsLoading(false);

        // Reset agent state after complete message
        saveMessageToSupabase(newMessage);
        resetAgentState();
        break;

      case "artifact":
        // Store generated artifact
        if (data.field && data.content) {
          setAgentArtifacts((prev) => ({
            ...prev,
            [data.field]: {
              type: data.type,
              content: data.content,
            },
          }));
        }
        break;

      case "error":
        toast.error(data.content || "An error occurred");
        setIsLoading(false);
        resetAgentState();
        break;

      case "complete":
      case "agent_complete":
        // If we haven't already added a message but have a summary, add it now
        if (responseSummaryRef.current && isLoading) {
          const finalMessage: Message = {
            id: `agent-${Date.now()}`,
            role: "assistant",
            content: responseSummaryRef.current,
          };

          setMessages((prev) => [...prev, finalMessage]);
          saveMessageToSupabase(finalMessage);
        }

        setIsLoading(false);
        mutate(`/api/chat/vote?threadId=${id}`);
        break;
    }
  };

  // Reset agent state between interactions
  const resetAgentState = () => {
    setAgentThoughts("");
    responseSummaryRef.current = "";
    // Don't clear artifacts immediately so user can see them until next interaction
  };

  // Save message to Supabase
  const saveMessageToSupabase = async (message: Message) => {
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        console.error("No authenticated user found");
        return;
      }

      // Save message to Supabase
      const { error } = await supabase.from("chat_messages").insert({
        id: message.id,
        thread_id: id,
        user_id: user.id,
        role: message.role,
        content: message.content,
      });

      if (error) {
        console.error("Error saving message to Supabase:", error);
      }
    } catch (error) {
      console.error("Error in saveMessageToSupabase:", error);
    }
  };

  // Handle sending messages
  const sendMessage = useCallback(async () => {
    if (!input.trim() || !ws || isLoading) return;

    // Create user message object
    const userMessage: Message = {
      role: "user",
      content: input,
      id: `user-${Date.now()}`,
    };

    // Update UI
    setIsLoading(true);
    setMessages((prev) => [...prev, userMessage]);
    setAgentThoughts("");
    setAgentState({});
    responseSummaryRef.current = "";

    // Save user message to Supabase
    await saveMessageToSupabase(userMessage);

    // Build the request
    const request = {
      type: "agent_request",
      agent_id: selectedAgent,
      content: input,
      thread_id: id,
      timestamp: new Date().toISOString(),
    };

    // Save for debugging
    lastRequestRef.current = request;

    // Send to WebSocket
    ws.send(JSON.stringify(request));
    setInput("");
  }, [input, ws, id, isLoading, selectedAgent]);

  // Handle form submission
  const handleSubmit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault?.();
      sendMessage();
    },
    [sendMessage],
  );

  // Handle cancellation
  const stop = useCallback(() => {
    if (!ws) return;

    ws.send(
      JSON.stringify({
        type: "stop",
        thread_id: id,
      }),
    );

    setIsLoading(false);
  }, [ws, id]);

  // Handle reloading the conversation
  const reload = useCallback(async () => {
    if (!ws || !lastRequestRef.current) return null;

    setIsLoading(true);
    ws.send(
      JSON.stringify({
        ...lastRequestRef.current,
        type: "reload",
      }),
    );

    return null;
  }, [ws]);

  // Switch to a different agent
  const switchAgent = (agentType: AgentType) => {
    setSelectedAgent(agentType);
    toast.info(`Switched to ${agentType.replace("_", " ")}`);
  };

  // Props for child components
  const inputProps = {
    input,
    setInput,
    attachments,
    setAttachments,
    chatId: id,
    messages,
  };

  const blockProps = {
    input,
    setInput,
    attachments,
    setAttachments,
    messages,
    setMessages,
    isVisible: isBlockVisible,
    chatId: id,
  };

  return (
    <>
      <div className="flex flex-col min-w-0 h-dvh bg-background">
        <ChatHeader
          chatId={id}
          selectedModelId={selectedModelId}
          selectedVisibilityType={selectedVisibilityType}
          isReadonly={isReadonly}
        />

        {/* Agent selection bar */}
        <div className="flex justify-center gap-2 pb-2 pt-1 border-b">
          <button
            onClick={() => switchAgent("chat_agent")}
            className={`px-3 py-1 text-sm rounded ${selectedAgent === "chat_agent" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
          >
            Chat Agent
          </button>
          <button
            onClick={() => switchAgent("summarizer_agent")}
            className={`px-3 py-1 text-sm rounded ${selectedAgent === "summarizer_agent" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
          >
            Summarizer
          </button>
          <button
            onClick={() => switchAgent("code_agent")}
            className={`px-3 py-1 text-sm rounded ${selectedAgent === "code_agent" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
          >
            Code Agent
          </button>
          <button
            onClick={() => switchAgent("data_agent")}
            className={`px-3 py-1 text-sm rounded ${selectedAgent === "data_agent" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
          >
            Data Agent
          </button>
          <button
            onClick={() => setShowThinking(!showThinking)}
            className={`px-3 py-1 text-sm rounded ml-4 ${showThinking ? "bg-green-500 text-white" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
          >
            {showThinking ? "Hide Thinking" : "Show Thinking"}
          </button>
        </div>

        {messages.length === 0 && (
          <PromptSuggestions
            label="Try one of these prompts!"
            append={(message) => {
              setInput(message.content);
            }}
            suggestions={
              selectedAgent === "summarizer_agent"
                ? [
                    "Summarize this document: [paste text here]",
                    "Give me a concise summary of these points",
                    "Extract the key insights from this text",
                  ]
                : selectedAgent === "code_agent"
                  ? [
                      "Write a function to calculate fibonacci numbers",
                      "Debug this code: [paste code here]",
                      "Explain how this algorithm works",
                    ]
                  : selectedAgent === "data_agent"
                    ? [
                        "Analyze this dataset: [paste data]",
                        "Create a visualization plan for this data",
                        "What insights can I get from this data?",
                      ]
                    : [
                        "Tell me about artificial intelligence",
                        "How do neural networks work?",
                        "What are the best practices for secure coding?",
                      ]
            }
          />
        )}

        {/* Agent thinking process (shown when streaming and toggle is on) */}
        {showThinking && agentThoughts && isLoading && (
          <div className="mx-auto w-full max-w-3xl px-4 py-2 my-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded text-sm">
            <div className="font-medium text-amber-800 dark:text-amber-400 mb-1 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M7.9 9.9a2.5 2.5 0 0 1 4.2-2.2"></path>
                <path d="m10.6 10.6 2-2"></path>
                <path d="m17 5 1 .5"></path>
                <path d="M12 19v.01"></path>
                <path d="m7 5-1 .5"></path>
                <path d="M15.6 10.8a1 1 0 1 1-1.414-1.414"></path>
              </svg>
              <span>Agent Thinking:</span>
            </div>
            <div className="whitespace-pre-wrap text-amber-700 dark:text-amber-300 font-mono text-xs max-h-40 overflow-y-auto">
              {agentThoughts}
            </div>
          </div>
        )}

        {/* Show agent state when useful */}
        {showThinking &&
          isLoading &&
          agentState &&
          Object.keys(agentState).length > 0 && (
            <div className="mx-auto w-full max-w-3xl px-4 py-2 my-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded text-sm">
              <div className="font-medium text-blue-800 dark:text-blue-400 mb-1 flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9h9"></path>
                  <path d="M12 7v5l2 2"></path>
                  <path d="M19 14v4h-4"></path>
                </svg>
                <span>Agent State:</span>
              </div>
              <pre className="whitespace-pre-wrap text-blue-700 dark:text-blue-300 font-mono text-xs max-h-40 overflow-y-auto">
                {JSON.stringify(agentState, null, 2)}
              </pre>
            </div>
          )}

        {/* Display generated artifacts */}
        {Object.keys(agentArtifacts).length > 0 && (
          <div className="mx-auto w-full max-w-3xl px-4 py-2 my-2 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 rounded">
            <div className="font-medium text-indigo-800 dark:text-indigo-400 mb-1 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
              <span>Generated Artifacts:</span>
            </div>

            {Object.entries(agentArtifacts).map(([key, artifact]) => (
              <div key={key} className="mb-3">
                <div className="text-sm font-medium text-indigo-700 dark:text-indigo-300 mt-2 mb-1">
                  {key
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                  :
                </div>

                {artifact.type.includes("code") ? (
                  <pre className="bg-gray-800 text-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {typeof artifact.content === "string"
                      ? artifact.content
                      : JSON.stringify(artifact.content, null, 2)}
                  </pre>
                ) : artifact.type.includes("json") ? (
                  <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs overflow-x-auto">
                    {typeof artifact.content === "string"
                      ? artifact.content
                      : JSON.stringify(artifact.content, null, 2)}
                  </pre>
                ) : (
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    {typeof artifact.content === "string"
                      ? artifact.content
                      : JSON.stringify(artifact.content)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <Messages
          chatId={id}
          isLoading={isLoading}
          votes={votes}
          messages={messages}
          setMessages={setMessages}
          reload={reload}
          isReadonly={isReadonly}
          isBlockVisible={isBlockVisible}
        />

        <form
          onSubmit={handleSubmit}
          className="flex mx-auto px-4 bg-background pb-4 md:pb-6 gap-2 w-full md:max-w-3xl"
        >
          {!isReadonly && (
            <MultimodalInput
              {...inputProps}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
              stop={stop}
            />
          )}
        </form>
      </div>

      <Block
        {...blockProps}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        stop={stop}
        reload={reload}
        votes={votes}
      />
    </>
  );
}

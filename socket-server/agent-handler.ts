import fetch from "node-fetch";
import WebSocket from "ws";

// Ensure fetch types are properly defined
type FetchResponse = Response & {
  body: { getReader(): { read(): Promise<{ done: boolean; value: Uint8Array }> } };
};

// Agent API configurations
const AGENT_API_BASE =
  process.env.AGENT_API_BASE || "http://192.168.2.13:8000/api/agent";

// Type definitions
type AgentRequestPayload = {
  thread_id: string;
  stream: boolean;
  input: any;
};

type AgentStreamEvent = {
  type: string;
  content?: string;
  field?: string;
  writes?: Record<string, any>;
  step?: number;
  agent_id?: string;
  thread_id?: string;
  role?: string;
  id?: string;
};

/**
 * Handle agent requests by routing them to the appropriate API endpoint
 * and streaming the results back to the client
 */
class AgentHandler {
  /**
   * Call an agent API and stream the results back through WebSocket
   *
   * @param {string} agentId - The ID of the agent to call
   * @param {string} input - The user input
   * @param {WebSocket} ws - WebSocket connection to stream results back
   * @param {string} threadId - The conversation thread ID
   * @param {string} token - Auth token for the request
   */
  async callAgent(
    agentId: string,
    input: string,
    ws: WebSocket,
    threadId: string,
    token?: string,
  ): Promise<void> {
    try {
      console.log(`Calling agent ${agentId} for thread ${threadId}`);

      // Create a request to the agent API
      const apiUrl = `${AGENT_API_BASE}/${agentId}/invoke?stream=true`;

      // Prepare request headers
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      // Add auth token if provided
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Create the request payload based on the agent type
      const payload = this.createAgentPayload(agentId, input, threadId);

      console.log(`Sending request to ${apiUrl}`);

      // Make the request to the agent API
      const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `API responded with status ${response.status}: ${errorText}`,
        );
      }

      if (!response.body) {
        throw new Error("No response body received from agent API");
      }

      // Send the initial processing message to the client
      ws.send(
        JSON.stringify({
          type: "agent_processing",
          agent_id: agentId,
          thread_id: threadId,
        }),
      );

      // Set up streaming response handling
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Process the streaming response
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Decode the chunk and combine with any partial chunk from previous iteration
        buffer += decoder.decode(value, { stream: true });

        // SSE data is formatted as "data: {...}\n\n"
        const lines = buffer.split("\n\n");

        // Keep the last (potentially incomplete) chunk
        buffer = lines.pop() || "";

        // Process complete chunks
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              // Remove 'data: ' prefix and parse as JSON
              const data = JSON.parse(line.slice(6)) as AgentStreamEvent;

              // Add threadId to each message
              const message = {
                ...data,
                thread_id: threadId,
              };

              // Send the message to the client
              ws.send(JSON.stringify(message));

              // Debug log
              if (data.type === "step") {
                console.log(`Streaming step ${data.step} for ${agentId}`);
              }
            } catch (e) {
              console.error("Error parsing SSE data:", e);
            }
          }
        }
      }

      // Send completion message
      ws.send(
        JSON.stringify({
          type: "agent_complete",
          agent_id: agentId,
          thread_id: threadId,
        }),
      );
    } catch (error) {
      console.error(`Error calling agent ${agentId}:`, error);
      ws.send(
        JSON.stringify({
          type: "error",
          content: error instanceof Error ? error.message : "Unknown error",
          thread_id: threadId,
        }),
      );
    }
  }

  /**
   * Create the appropriate payload for different agent types
   */
  createAgentPayload(
    agentId: string,
    input: string,
    threadId: string,
  ): AgentRequestPayload {
    // Base payload that all agents can use
    const basePayload = {
      thread_id: threadId,
      stream: true,
    };

    // Customize payload based on agent type
    switch (agentId) {
      case "summarizer_agent":
        return {
          ...basePayload,
          input: {
            contents: Array.isArray(input) ? input : [input],
          },
        };

      case "code_agent":
        return {
          ...basePayload,
          input: {
            code: input,
            language: "auto", // Auto-detect or can be specified
          },
        };

      case "data_agent":
        return {
          ...basePayload,
          input: {
            query: input,
            format: "auto", // Or 'table', 'chart', etc.
          },
        };

      case "chat_agent":
      default:
        // Default for general chat interaction
        return {
          ...basePayload,
          input: {
            query: input,
          },
        };
    }
  }

  /**
   * Handle WebSocket message for agent interaction
   */
  handleMessage(
    message: string | Buffer,
    ws: WebSocket,
    threadId: string,
    authToken?: string,
  ): void {
    try {
      // Parse the message if it's a string
      let parsedMessage: any;
      try {
        parsedMessage =
          typeof message === "string"
            ? JSON.parse(message)
            : JSON.parse(message.toString());
      } catch (e) {
        // If it can't be parsed as JSON, treat it as a simple message
        parsedMessage = {
          type: "message",
          content: message.toString(),
          agent_id: "chat_agent", // Default agent
        };
      }

      // Handle different message types
      const { type, agent_id, content } = parsedMessage;

      if (type === "agent_request") {
        // For agent requests, route to the appropriate agent
        this.callAgent(
          agent_id || "chat_agent", // Default to chat agent if not specified
          content,
          ws,
          threadId,
          authToken,
        );
      } else if (type === "stop") {
        // Handle stop request
        // For now we can't actually stop the agent, just report that we received the request
        ws.send(
          JSON.stringify({
            type: "stopped",
            thread_id: threadId,
          }),
        );
      }
    } catch (error) {
      console.error("Error handling agent message:", error);
      ws.send(
        JSON.stringify({
          type: "error",
          content: error instanceof Error ? error.message : "Unknown error",
          thread_id: threadId,
        }),
      );
    }
  }
}

const agentHandler = new AgentHandler();
export default agentHandler;

import express from "express";
import http from "http";
import { Server, Socket } from "socket.io";
import cors from "cors";
import fetch from "node-fetch";
import agentHandler from "./agent-handler";
import WebSocket from "ws";

// Ensure fetch types are properly defined
type FetchResponse = Response & {
  body: { getReader(): { read(): Promise<{ done: boolean; value: Uint8Array }> } };
};

// Define types for agent interactions
type AgentType =
  | "chat_agent"
  | "summarizer_agent"
  | "code_agent"
  | "data_agent";

type AgentState = {
  summary?: string;
  index?: number;
  contents?: string[];
  [key: string]: any;
};

type AgentThought = {
  thought: string;
  sources?: string[];
};

type AgentArtifact = {
  type: string;
  content: any;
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
  state?: AgentState;
  thinking?: AgentThought;
};

// Client message types
type AgentRequestMessage = {
  type: "agent_request";
  agent_id: AgentType;
  content: string;
  thread_id: string;
  timestamp?: string;
  token?: string;
};

type StopMessage = {
  type: "stop";
  thread_id: string;
};

type ReloadMessage = {
  type: "reload";
  agent_id: AgentType;
  content: string;
  thread_id: string;
  timestamp?: string;
  token?: string;
};

type InitMessage = {
  type: "init";
  messages: any[];
};

type AgentMessage =
  | AgentRequestMessage
  | StopMessage
  | ReloadMessage
  | InitMessage;

// Socket.io event interfaces
interface ServerToClientEvents {
  agentResponse: (data: AgentStreamEvent) => void;
  providers: (data: any) => void;
  models: (data: any) => void;
}

interface ClientToServerEvents {
  agentRequest: (message: AgentRequestMessage) => void;
  agentMessage: (message: AgentMessage) => void;
  stop: (message: StopMessage) => void;
  reload: (message: ReloadMessage) => void;
  getProviders: () => void;
  getModels: (params: ModelParams) => void;
  disconnect: () => void;
}

// Model parameter type
type ModelParams = {
  page?: string;
  pageSize?: string;
  provider?: string;
  searchQuery?: string;
};

// Create Express app
const app = express();
app.use(cors());

// Create HTTP server
const server = http.createServer(app);

// Set up Socket.io with CORS
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://192.168.2.13:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  path: '/socket.io', // Explicit socket.io path
});

// API base URL for fetching LLM data
const API_BASE_URL = process.env.API_BASE_URL || "http://192.168.2.13:8000/api";

// Function to fetch LLM providers from your API
async function fetchProviders() {
  try {
    const response = await fetch(`${API_BASE_URL}/llm-providers`) as FetchResponse;
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching providers:", error);
    return { error: "Failed to fetch providers" };
  }
}

// Function to fetch LLM models from your API
async function fetchModels(params: ModelParams = {}) {
  try {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page);
    if (params.pageSize) queryParams.append("pageSize", params.pageSize);
    if (params.provider) queryParams.append("provider", params.provider);
    if (params.searchQuery) queryParams.append("search", params.searchQuery);

    const url = `${API_BASE_URL}/llm-models?${queryParams.toString()}`;
    const response = await fetch(url) as FetchResponse;
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching models:", error);
    return { error: "Failed to fetch models" };
  }
}

// Create a WebSocket proxy to adapt Socket.io interface to WebSocket expected by agent-handler
function createWebSocketProxy(socket: Socket): WebSocket {
  // Create a mock WebSocket object that forwards messages to Socket.io
  const mockWebSocket: any = {
    send: (data: string) => {
      try {
        const parsedData = JSON.parse(data);
        socket.emit("agentResponse", parsedData);
      } catch (err) {
        console.error("Error parsing WebSocket data:", err);
        socket.emit("agentResponse", {
          type: "error",
          content: "Error processing server response",
        });
      }
    },
    // Required WebSocket properties (won't be used by our implementation)
    onmessage: null,
    onopen: null,
    onclose: null,
    onerror: null,
    close: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
    readyState: WebSocket.OPEN,
    url: "",
    extensions: "",
    protocol: "",
    binaryType: "blob" as BinaryType,
  };
  
  // Add static WebSocket properties
  mockWebSocket.CONNECTING = WebSocket.CONNECTING;
  mockWebSocket.OPEN = WebSocket.OPEN;
  mockWebSocket.CLOSING = WebSocket.CLOSING;
  mockWebSocket.CLOSED = WebSocket.CLOSED;
  
  return mockWebSocket as WebSocket;
}

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Handle provider data requests
  socket.on("getProviders", async () => {
    const data = await fetchProviders();
    socket.emit("providers", data);
  });

  // Handle model data requests
  socket.on("getModels", async (params: ModelParams) => {
    const data = await fetchModels(params);
    socket.emit("models", data);
  });

  // Handle agent requests
  socket.on("agentRequest", (message: AgentRequestMessage) => {
    console.log(`Agent request received for ${message.agent_id}`);

    // Create proxy WebSocket to adapt Socket.io to the agent handler
    const wsProxy = createWebSocketProxy(socket);

    // Call the agent handler
    agentHandler.callAgent(
      message.agent_id,
      message.content,
      wsProxy,
      message.thread_id,
      message.token,
    );
  });

  // Handle generic agent messages
  socket.on("agentMessage", (message: AgentMessage) => {
    console.log(`Agent message received: ${message.type}`);

    // Create proxy WebSocket to adapt Socket.io to the agent handler
    const wsProxy = createWebSocketProxy(socket);

    // Call the appropriate handler based on message type
    if (message.type === "agent_request") {
      agentHandler.callAgent(
        message.agent_id,
        message.content,
        wsProxy,
        message.thread_id,
        message.token,
      );
    } else if (message.type === "stop" || message.type === "reload") {
      // Handle these message types
      agentHandler.handleMessage(
        JSON.stringify(message),
        wsProxy,
        message.thread_id,
      );
    } else {
      // Handle other message types including 'init'
      console.log(`Unhandled message type: ${message.type}`);
      wsProxy.send(
        JSON.stringify({
          type: "system",
          content: `Received ${message.type} message`,
          thread_id: "system",
        }),
      );
    }
  });

  // Legacy chat WebSocket compatibility
  socket.onAny((event: string, ...args: any[]) => {
    // If it's not one of our explicitly handled events, log it
    if (
      !["getProviders", "getModels", "agentRequest", "agentMessage"].includes(
        event,
      )
    ) {
      console.log(`Received legacy event: ${event}`, args[0]);

      // Handle some basic legacy events for backward compatibility
      if (event === "stop") {
        const wsProxy = createWebSocketProxy(socket);
        const threadId = args[0]?.thread_id || "unknown";
        agentHandler.handleMessage(
          JSON.stringify({ type: "stop", thread_id: threadId }),
          wsProxy,
          threadId,
        );
      }
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start the server
const PORT = process.env.PORT || 8001; // Changed to 8001 to avoid conflict
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Socket.io server running on 0.0.0.0:${PORT}`);
});

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down server...");
  io.close();
  server.close(() => {
    console.log("Server shut down");
    process.exit(0);
  });
});

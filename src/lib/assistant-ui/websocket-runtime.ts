import { AssistantRuntime, ThreadMessage } from "@assistant-ui/react";

interface HaiveRuntimeOptions {
  threadId: string;
  agentName: string;
  userId: string;
  modelId?: string;
  onThinking?: (thought: string) => void;
  onStateUpdate?: (state: any) => void;
  onArtifact?: (artifact: any) => void;
}

export function createHaiveRuntime(options: HaiveRuntimeOptions): AssistantRuntime {
  const {
    threadId,
    agentName,
    userId,
    modelId = "gpt-4o",
    onThinking,
    onStateUpdate,
    onArtifact
  } = options;

  let ws: WebSocket | null = null;
  const messages: ThreadMessage[] = [];
  const listeners = new Set<() => void>();

  // Connect to WebSocket
  const connect = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws/chat/${agentName}`;
    
    console.log("🔌 Connecting to WebSocket:", wsUrl);
    
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("✅ WebSocket connected");
      
      // Send initial connection message
      ws?.send(JSON.stringify({
        type: "connect",
        threadId,
        userId,
        modelId
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📨 WebSocket message:", data);

        switch (data.type) {
          case "message":
            messages.push({
              id: data.id || crypto.randomUUID(),
              role: data.role,
              content: [{ type: "text", text: data.content }],
              createdAt: new Date()
            });
            notifyListeners();
            break;

          case "thinking":
            onThinking?.(data.content);
            break;

          case "state_update":
            onStateUpdate?.(data.state);
            break;

          case "artifact":
            onArtifact?.(data.artifact);
            break;

          case "error":
            console.error("❌ WebSocket error:", data.error);
            break;
        }
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("❌ WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("🔌 WebSocket disconnected");
      // Attempt to reconnect after 3 seconds
      setTimeout(connect, 3000);
    };
  };

  const notifyListeners = () => {
    listeners.forEach(listener => listener());
  };

  // Initialize connection
  connect();

  // Create runtime object
  const runtime: AssistantRuntime = {
    threadId,
    messages,
    
    subscribe: (callback: () => void) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },

    sendMessage: async (content: string) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        console.error("WebSocket not connected");
        return;
      }

      // Add user message to local state
      const userMessage: ThreadMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: [{ type: "text", text: content }],
        createdAt: new Date()
      };
      messages.push(userMessage);
      notifyListeners();

      // Send to WebSocket
      ws.send(JSON.stringify({
        type: "message",
        content,
        threadId,
        userId,
        modelId
      }));
    },

    destroy: () => {
      if (ws) {
        ws.close();
        ws = null;
      }
      listeners.clear();
    }
  } as AssistantRuntime;

  return runtime;
}
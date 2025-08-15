# Socket Server for Agent Integration

This WebSocket server provides real-time communication between the Staidium frontend and the agent handler API, facilitating agent interactions for chat, summarization, code analysis, and data analysis.

## Configuration

The server is configured to use the following environment variables:

- `PORT`: The port to run the server on (default: 8000)
- `CLIENT_URL`: The URL of the client application (default: "http://192.168.2.13:3000")
- `API_BASE_URL`: The base URL for the agent API (default: "http://192.168.2.13:8000/api")
- `AGENT_API_BASE`: The base URL for the agent API (default: "http://192.168.2.13:8000/api/agent")

## Setup

1. Install dependencies:
   ```bash
   cd socket-server
   pnpm install
   ```

2. For development with auto-reload:
   ```bash
   pnpm dev
   ```

3. For production:
   ```bash
   pnpm build
   pnpm start
   ```

## Available Scripts

This project is configured to work with the Next.js ecosystem:

- `pnpm dev`: Run the server in development mode with auto-reload
- `pnpm build`: Compile TypeScript to JavaScript
- `pnpm start`: Run the compiled JavaScript (for production)
- `pnpm lint`: Run ESLint on the TypeScript files

## WebSocket Endpoints

The server provides the following WebSocket endpoints:

- `/`: Main socket.io endpoint for agent interactions
- WebSockets are available at `ws://192.168.2.13:8000/ws/chat/:id` for standard chat

## Agent Types

The server supports multiple agent types:

- `chat_agent`: General chat interaction
- `summarizer_agent`: Summarizes content
- `code_agent`: Analyzes code
- `data_agent`: Processes data queries

## Message Types

Messages to the socket server can be of the following types:

- `agent_request`: Request to call an agent
- `stop`: Request to stop an agent
- `reload`: Request to reload an agent
- `init`: Initialize a conversation with previous messages

## Integration with Frontend

The frontend should connect to the WebSocket server at `ws://192.168.2.13:8000/ws/chat/:id` where `:id` is the chat ID.

Example connection in React:
```typescript
const websocket = new WebSocket(`ws://192.168.2.13:8000/ws/chat/${id}`);
```
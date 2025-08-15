# API Documentation

This document provides comprehensive documentation for all API endpoints in the Staidium application.

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://your-domain.com/api`

## Authentication

Most API endpoints require authentication via Supabase session. The authentication token should be included in cookies automatically by the Supabase client.

```typescript
// Authentication is handled automatically by Supabase client
const supabase = createClient();
const { data: { session } } = await supabase.auth.getSession();
```

## API Endpoints

### Chat API

#### POST `/api/chat`

Handles chat messages and AI responses with streaming support.

**Authentication**: Required

**Rate Limit**: 10 requests/minute (production)

**Request Body**:
```typescript
{
  messages: Array<{
    role: "user" | "assistant" | "system";
    content: string;
  }>;
  model?: string;           // Default: "gpt-4o"
  threadId?: string;        // Optional: existing thread ID
  userId?: string;          // Optional: override user ID
  temperature?: number;     // Optional: model temperature
  maxTokens?: number;       // Optional: max response tokens
  topP?: number;           // Optional: nucleus sampling
  tools?: Array<any>;      // Optional: function calling tools
  toolChoice?: string;     // Optional: tool selection
}
```

**Response**: Server-Sent Events (SSE) stream
```
data: {"id":"msg_123","choices":[{"delta":{"content":"Hello"}}]}

data: {"id":"msg_123","choices":[{"delta":{"content":" world!"}}]}

data: [DONE]
```

**Error Responses**:
- `400 Bad Request`: Invalid input or validation error
- `401 Unauthorized`: No valid session
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

**Example Usage**:
```typescript
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Hello, how are you?' }
    ],
    model: 'gpt-4o',
    threadId: 'thread_123'
  }),
});

const reader = response.body.getReader();
// Handle streaming response
```

### Vote API

#### POST `/api/chat/vote`

Records user votes on chat messages.

**Authentication**: Required

**Request Body**:
```typescript
{
  messageId: string;        // ID of the message to vote on
  userId: string;          // ID of the voting user
  value: "up" | "down";    // Vote value
}
```

**Response**:
```typescript
{
  success: boolean;
  vote: {
    id: string;
    message_id: string;
    user_id: string;
    value: "up" | "down";
    created_at: string;
  }
}
```

### Dashboard API

#### GET `/api/dashboard`

Retrieves dashboard statistics and recent activity.

**Authentication**: Required

**Response**:
```typescript
{
  stats: {
    totalChats: number;
    totalMessages: number;
    activeThreads: number;
    modelsUsed: string[];
  };
  recentActivity: Array<{
    id: string;
    type: "chat" | "thread" | "message";
    title: string;
    timestamp: string;
    metadata?: any;
  }>;
}
```

### Authentication API

#### POST `/api/auth/signout`

Signs out the current user.

**Authentication**: Required

**Response**: Redirect to `/login`

### WebSocket Info API

#### GET `/api/llm-models-ws`

Provides WebSocket connection information (placeholder for future implementation).

**Authentication**: None

**Response**:
```typescript
{
  message: string;
  websocketUrl?: string;
  status: "available" | "not_implemented";
}
```

## Data Formats

### Message Format

```typescript
interface Message {
  id: string;
  thread_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  model?: string;
  created_at: string;
  updated_at: string;
  metadata?: {
    tokens?: number;
    model_name?: string;
    [key: string]: any;
  };
}
```

### Thread Format

```typescript
interface Thread {
  id: string;
  user_id: string;
  title: string;
  model?: string;
  visibility: "public" | "private" | "team";
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
}
```

### Error Format

```typescript
interface APIError {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}
```

## Rate Limiting

Production environment implements rate limiting:

- **Default**: 10 requests per minute per IP
- **Streaming endpoints**: Counted as single request
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Streaming Responses

The chat API uses Server-Sent Events (SSE) for streaming:

1. Set up EventSource or manual streaming
2. Parse each `data:` line as JSON
3. Handle `[DONE]` message to close stream
4. Implement error handling for connection issues

```typescript
const eventSource = new EventSource('/api/chat');
eventSource.onmessage = (event) => {
  if (event.data === '[DONE]') {
    eventSource.close();
    return;
  }
  const data = JSON.parse(event.data);
  // Process streaming data
};
```

## Integration with Haive Backend

The chat API integrates with Haive backend when configured:

1. **Environment Variable**: `HAIVE_API_URL` and `HAIVE_API_KEY`
2. **Request Forwarding**: Chat requests are forwarded to Haive
3. **Response Mapping**: Haive responses mapped to expected format
4. **Fallback**: Mock responses in development if not configured

## Best Practices

### 1. Error Handling

Always implement proper error handling:

```typescript
try {
  const response = await fetch('/api/chat', { /* ... */ });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }
  // Handle success
} catch (error) {
  console.error('API Error:', error);
  // Handle error appropriately
}
```

### 2. Request Validation

Use TypeScript interfaces and Zod schemas:

```typescript
import { z } from 'zod';

const ChatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string()
  })),
  model: z.string().optional(),
  // ... other fields
});
```

### 3. Streaming Handling

Implement proper streaming with abort control:

```typescript
const controller = new AbortController();

// Start streaming
const response = await fetch('/api/chat', {
  signal: controller.signal,
  // ... other options
});

// Abort if needed
controller.abort();
```

### 4. Authentication

Always verify authentication in API routes:

```typescript
const supabase = createClient();
const { data: { session } } = await supabase.auth.getSession();

if (!session) {
  return new Response('Unauthorized', { status: 401 });
}
```

## Testing APIs

### Development Testing

1. Use the built-in API test page at `/api-test`
2. Mock responses available without AI provider keys
3. Detailed error messages in development mode

### Production Testing

1. Implement proper monitoring and logging
2. Use health check endpoints
3. Monitor rate limit headers
4. Set up error alerting

## Future API Enhancements

1. **GraphQL Endpoint**: For complex data queries
2. **WebSocket Support**: Real-time updates
3. **Batch Operations**: Multiple operations in single request
4. **Webhook System**: Event notifications
5. **API Versioning**: Version control for breaking changes
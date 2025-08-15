# Chat System Documentation

The chat system is the core feature of Staidium, providing a sophisticated interface for interacting with multiple AI models.

## Architecture Overview

```
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Chat UI       │────▶│  Chat API    │────▶│  AI Providers   │
│  Components     │◀────│  /api/chat   │◀────│  (OpenAI, etc)  │
└─────────────────┘     └──────────────┘     └─────────────────┘
         │                      │                      
         ▼                      ▼                      
┌─────────────────┐     ┌──────────────┐     
│   Supabase      │◀────│  Haive       │     
│   Database      │     │  Backend     │     
└─────────────────┘     └──────────────┘     
```

## Key Components

### 1. Chat Interface (`src/app/(protected)/chat/[id]/page.tsx`)

The main chat interface provides:
- Message input and display
- Streaming response rendering
- Model selection
- Thread information
- Message actions (copy, vote, regenerate)

### 2. Thread Management (`src/app/(protected)/chat/page.tsx`)

Thread listing and management:
- Create new threads
- View thread history
- Search threads
- Delete threads
- Thread metadata

### 3. Chat Service (`src/lib/chat/supabase-chat.ts`)

Core chat functionality:

```typescript
export class SupabaseChatService {
  // Thread operations
  async createThread(title: string, userId: string, metadata?: any)
  async getThreads(userId: string)
  async getThread(threadId: string)
  async updateThread(threadId: string, updates: any)
  async deleteThread(threadId: string)
  
  // Message operations
  async addMessage(threadId: string, message: Message)
  async getMessages(threadId: string)
  async updateMessage(messageId: string, updates: any)
  async deleteMessage(messageId: string)
  
  // Additional features
  async voteMessage(messageId: string, userId: string, value: 'up' | 'down')
  async createDocument(threadId: string, title: string, content: string)
}
```

## Database Schema

### Tables

#### `chat_threads`
```sql
CREATE TABLE chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  model TEXT,
  visibility TEXT DEFAULT 'private',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB
);
```

#### `chat_messages`
```sql
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  model TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB
);
```

#### `chat_votes`
```sql
CREATE TABLE chat_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  value TEXT CHECK (value IN ('up', 'down')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);
```

#### `chat_documents`
```sql
CREATE TABLE chat_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  kind TEXT DEFAULT 'text',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB
);
```

## API Integration

### Chat Endpoint (`/api/chat`)

The main chat API handles:

1. **Request Processing**
   - Validate input messages
   - Check authentication
   - Apply rate limiting

2. **AI Provider Selection**
   - Route to appropriate provider based on model
   - Handle provider-specific formatting
   - Manage API keys

3. **Response Streaming**
   - Server-Sent Events (SSE) for real-time streaming
   - Chunk processing
   - Error handling during stream

4. **Database Operations**
   - Save messages
   - Update thread metadata
   - Track usage statistics

### Message Format

```typescript
interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  name?: string;
  function_call?: {
    name: string;
    arguments: string;
  };
}
```

## Features

### 1. Multi-Model Support

Supports various AI models:
- OpenAI: GPT-4, GPT-3.5
- Anthropic: Claude 3, Claude 2
- Cohere: Command models
- Hugging Face: Open source models

Model configuration:
```typescript
interface Model {
  id: string;
  name: string;
  provider: string;
  contextLength: number;
  pricing: {
    input: number;
    output: number;
  };
  capabilities: string[];
}
```

### 2. Streaming Responses

Real-time streaming implementation:
```typescript
// Client-side streaming handler
const response = await fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ messages, model }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  // Process streaming chunk
}
```

### 3. Message Voting

Users can vote on AI responses:
- Upvote helpful responses
- Downvote unhelpful responses
- Track vote statistics
- Use for model improvement

### 4. Thread Sharing

Collaboration features:
- Public threads
- Team sharing
- Read-only access
- Shareable links

### 5. Document Generation

Create documents from chat:
- Export conversations
- Generate summaries
- Create reports
- Code extraction

## UI Components

### Key Components

1. **ChatInterface** (`src/components/chat/chat-interface.tsx`)
   - Main chat UI container
   - Message display
   - Input handling

2. **MessageList** (`src/components/chat/message-list.tsx`)
   - Renders chat messages
   - Handles scrolling
   - Loading states

3. **MessageInput** (`src/components/chat/message-input.tsx`)
   - Text input with markdown
   - File attachments
   - Voice input (future)

4. **ModelSelector** (`src/components/chat/model-selector.tsx`)
   - Choose AI model
   - Display model info
   - Show pricing

5. **ThreadSidebar** (`src/components/chat/thread-sidebar.tsx`)
   - Thread navigation
   - Thread actions
   - Search functionality

## Advanced Features

### 1. Function Calling

Support for AI function calling:
```typescript
const tools = [{
  type: 'function',
  function: {
    name: 'get_weather',
    description: 'Get weather information',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string' }
      }
    }
  }
}];
```

### 2. Context Management

Efficient context handling:
- Token counting
- Context trimming
- Message prioritization
- System message handling

### 3. Error Recovery

Robust error handling:
- Retry logic
- Fallback responses
- Error message display
- Connection recovery

### 4. Caching

Performance optimizations:
- Message caching
- Thread list caching
- Model metadata caching
- Response caching (development)

## Best Practices

### 1. Message Handling

```typescript
// Always validate messages before sending
const validateMessage = (content: string): boolean => {
  return content.trim().length > 0 && content.length < 10000;
};

// Handle empty responses
if (!response || response.trim() === '') {
  setError('Received empty response');
  return;
}
```

### 2. Stream Processing

```typescript
// Properly handle stream interruption
const controller = new AbortController();

// Cleanup on unmount
useEffect(() => {
  return () => controller.abort();
}, []);
```

### 3. Error States

```typescript
// Comprehensive error handling
try {
  const response = await sendMessage(content);
  // Handle success
} catch (error) {
  if (error.name === 'AbortError') {
    // Handle cancellation
  } else if (error.status === 429) {
    // Handle rate limiting
  } else {
    // Handle general error
  }
}
```

## Performance Considerations

1. **Message Pagination**
   - Load messages in batches
   - Implement virtual scrolling
   - Lazy load old messages

2. **Optimistic Updates**
   - Show message immediately
   - Update after confirmation
   - Handle conflicts

3. **Debouncing**
   - Debounce typing indicators
   - Throttle scroll events
   - Batch database updates

## Security Considerations

1. **Input Sanitization**
   - Prevent XSS attacks
   - Validate message content
   - Escape special characters

2. **Access Control**
   - Verify thread ownership
   - Check team permissions
   - Validate API keys

3. **Data Privacy**
   - Encrypt sensitive messages
   - Implement data retention
   - Handle PII appropriately

## Future Enhancements

1. **Real-time Collaboration**
   - WebSocket integration
   - Live typing indicators
   - Presence awareness

2. **Advanced Features**
   - Voice messages
   - Image understanding
   - File analysis
   - Code execution

3. **Integrations**
   - Slack integration
   - Email notifications
   - Webhook support
   - API extensions
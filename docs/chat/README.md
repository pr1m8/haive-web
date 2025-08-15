# Chat System Documentation

This document provides an overview of the chat system implemented in the Staidium AI platform.

## Overview

The chat system enables users to interact with various AI models in a threaded conversation format. It supports features such as:

- Creating new chat threads
- Sending and receiving messages
- Storing conversation history
- Visibility controls (private, public, team)
- Document generation and editing
- Voting on messages

## Database Schema

The chat functionality is built on dedicated Supabase schema (`chats`) with the following tables:

### chats.threads

Stores metadata about each chat conversation.

| Column          | Type      | Description                    |
| --------------- | --------- | ------------------------------ |
| id              | UUID      | Primary key                    |
| user_id         | UUID      | Reference to auth.users        |
| title           | TEXT      | Chat title                     |
| model_id        | TEXT      | ID of the AI model used        |
| visibility      | TEXT      | 'private', 'public', or 'team' |
| created_at      | TIMESTAMP | Creation timestamp             |
| updated_at      | TIMESTAMP | Last update timestamp          |
| last_message_at | TIMESTAMP | Last message timestamp         |

### chats.messages

Stores individual messages in each chat thread.

| Column     | Type      | Description                      |
| ---------- | --------- | -------------------------------- |
| id         | UUID      | Primary key                      |
| thread_id  | UUID      | Reference to chats.threads       |
| user_id    | UUID      | Reference to auth.users          |
| role       | TEXT      | 'user', 'assistant', or 'system' |
| content    | TEXT      | Message content                  |
| created_at | TIMESTAMP | Creation timestamp               |

### chats.attachments

Stores file attachments for messages.

| Column     | Type      | Description                 |
| ---------- | --------- | --------------------------- |
| id         | UUID      | Primary key                 |
| message_id | UUID      | Reference to chats.messages |
| file_name  | TEXT      | Original file name          |
| file_type  | TEXT      | MIME type                   |
| file_url   | TEXT      | URL to the file storage     |
| created_at | TIMESTAMP | Creation timestamp          |

### chats.votes

Stores user votes on messages.

| Column     | Type      | Description                 |
| ---------- | --------- | --------------------------- |
| id         | UUID      | Primary key                 |
| message_id | UUID      | Reference to chats.messages |
| user_id    | UUID      | Reference to auth.users     |
| value      | TEXT      | 'up' or 'down'              |
| created_at | TIMESTAMP | Creation timestamp          |

### chats.team_access

Manages team access to shared chats.

| Column     | Type      | Description                |
| ---------- | --------- | -------------------------- |
| id         | UUID      | Primary key                |
| thread_id  | UUID      | Reference to chats.threads |
| team_id    | UUID      | Reference to public.teams  |
| created_at | TIMESTAMP | Creation timestamp         |

### chats.documents

Stores documents generated during chats.

| Column     | Type      | Description                |
| ---------- | --------- | -------------------------- |
| id         | UUID      | Primary key                |
| thread_id  | UUID      | Reference to chats.threads |
| title      | TEXT      | Document title             |
| content    | TEXT      | Document content           |
| kind       | TEXT      | 'text' or 'code'           |
| created_at | TIMESTAMP | Creation timestamp         |
| updated_at | TIMESTAMP | Last update timestamp      |

### chats.suggestions

Stores suggestions for document content.

| Column      | Type      | Description                  |
| ----------- | --------- | ---------------------------- |
| id          | UUID      | Primary key                  |
| document_id | UUID      | Reference to chats.documents |
| content     | TEXT      | Suggestion content           |
| position    | INTEGER   | Position in the document     |
| created_at  | TIMESTAMP | Creation timestamp           |

## Security Architecture

The chat system implements a multi-layered security approach:

### 1. Schema Isolation

All chat-related tables are isolated in a dedicated `chats` schema, providing logical separation from other application data. Public views are created to simplify access while maintaining schema isolation.

### 2. Row-Level Security (RLS) Policies

Comprehensive RLS policies secure data access at the database level:

- **Thread access control**:

  - Users can view only their own private threads
  - Public threads are visible to all authenticated users
  - Team threads are accessible only to team members

- **Message protection**:
  - Messages inherit visibility rules from their parent thread
  - Users can only edit/delete their own messages
- **Document security**:
  - Documents follow thread visibility rules
  - Only thread owners can delete documents
- **Team access management**:
  - Only team owners/admins can share threads with teams
  - Thread owners maintain ultimate control over thread visibility

### 3. Server-Side Actions

All data operations are performed through server-side actions with proper validation:

- Data validation before database operations
- Automatic user ID association
- Permission checks beyond RLS capabilities
- Built-in error handling and logging

### 4. Middleware Protection

Route-level middleware provides an additional security layer:

- Authentication checks before accessing chat routes
- Thread ownership validation for specific threads
- Team access verification for team threads
- Automatic redirection for unauthorized access

## Components

### Chat Page

The main chat interface that displays chat messages and allows users to send new messages.

**Location**: `/src/app/(protected)/chat/[id]/page.tsx`

### Chat Threads Page

Lists all available chat threads and allows creating new ones.

**Location**: `/src/app/(protected)/chat/page.tsx`

### Supabase Chat Service

Provides methods for interacting with the chat database.

**Location**: `/src/lib/chat/services/supabase-chat.ts`

### Chat Component

The core component that manages message display and interaction.

**Location**: `/src/components/chat/chat.tsx`

### Data Stream Handler

Handles real-time updates in chat.

**Location**: `/src/components/chat/data-stream-handler.tsx`

## WebSocket Integration

The chat system uses WebSockets for real-time message streaming. Messages are:

1. Sent to the WebSocket server for processing
2. Processed by the AI model
3. Returned via WebSocket streaming
4. Saved to the Supabase database

WebSocket server is located at: `/socket-server/server.js`

## Usage

### Creating a New Chat

```typescript
// Client-side
const createNewChat = async () => {
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("chat_threads")
    .insert({
      user_id: userData.user.id,
      title: "New Chat",
      model_id: "gpt-4o",
      visibility: "private",
    })
    .select()
    .single();

  if (data) {
    router.push(`/chat/${data.id}`);
  }
};
```

### Sending a Message

```typescript
// Client-side
const sendMessage = async (threadId, content) => {
  // 1. Create message in Supabase
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();

  await supabase.from("chat_messages").insert({
    thread_id: threadId,
    user_id: userData.user.id,
    role: "user",
    content,
  });

  // 2. Send to WebSocket for AI processing
  ws.send(
    JSON.stringify({
      type: "message",
      threadId,
      content,
    }),
  );
};
```

## Future Improvements

- Implement message reactions
- Add code execution capabilities
- Support for thread branching
- Enhanced message formatting
- Collaborative editing features

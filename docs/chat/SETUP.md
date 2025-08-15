# Chat System Setup Guide

This guide explains how to set up the chat system database in Supabase.

## Prerequisites

- Supabase project set up
- Supabase CLI installed
- Next.js 14+ (for server actions)

## Setup Steps

### 1. Apply the Migration Files

The chat system requires two migration files:

1. `20250503100000_chats_schema.sql` - Creates the database schema and tables
2. `20250503100001_chats_rls_policies.sql` - Sets up Row Level Security policies

To apply these migrations:

```bash
# Navigate to your project root
cd /path/to/staidium3

# Apply migrations using Supabase CLI
supabase db push
```

Or manually apply the migrations in the Supabase dashboard SQL editor.

### 2. Verify Database Setup

After applying migrations, verify that all tables are created:

1. Go to the Supabase dashboard
2. Navigate to the "Table Editor" section
3. Confirm the `chats` schema exists with the following tables:
   - threads
   - messages
   - attachments
   - votes
   - team_access
   - documents
   - suggestions
4. Verify the public views are created:
   - chat_threads
   - chat_messages

### 3. Set Up WebSocket Server

The chat system uses WebSockets for real-time message streaming:

```bash
# Navigate to the socket server directory
cd socket-server

# Install dependencies
npm install

# Start the server
node server.js
```

Make sure the WebSocket server is running on the same port configured in the chat component (default: 8000).

### 4. Configure Environment Variables

The chat system requires the following environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Configure Server Actions and Middleware

The chat system uses server actions for secure database operations and middleware for route protection:

1. Ensure middleware is properly configured in `middleware.ts`:

   ```typescript
   // Check that chat paths are protected
   if (path.startsWith("/chat")) {
     // Authentication check
     if (!user) {
       const redirectUrl = new URL("/login", request.url);
       redirectUrl.searchParams.set("redirect", path);
       return NextResponse.redirect(redirectUrl);
     }
   }

   // Thread access protection
   if (path.startsWith("/chat/")) {
     // Verify thread access
     // ...
   }
   ```

2. Verify server actions are set up in `/app/actions/chat/` directory:

   - threads.ts - Thread management
   - messages.ts - Message operations
   - documents.ts - Document handling

3. Make sure the client is configured to use server actions instead of direct Supabase calls:

   ```typescript
   // In chat components or custom hooks
   import { addMessage, getMessages } from "@/app/actions/chat";

   // Use server actions
   const sendMessage = async () => {
     const result = await addMessage(threadId, "user", messageText);
     // Handle result
   };
   ```

### 6. Test the Setup

1. Navigate to the application
2. Login with a valid user account
3. Go to the chat section
4. Create a new chat thread (verify RLS and server actions)
5. Send a test message (verify WebSocket and database integration)
6. Access a specific thread directly via URL (verify middleware protection)
7. Try to access a thread you don't own (should redirect to chat list)

## Troubleshooting

### Missing Tables

If tables are not created:

```sql
-- Check if tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name LIKE 'chat_%';
```

### RLS Issues

If you experience permission errors:

1. Temporarily disable RLS for testing:

```sql
ALTER TABLE public.chat_threads DISABLE ROW LEVEL SECURITY;
-- Repeat for other tables
```

2. Check the policy definitions:

```sql
SELECT * FROM pg_policies WHERE tablename LIKE 'chat_%';
```

### WebSocket Connection Issues

If the chat doesn't connect to the WebSocket server:

1. Check that the server is running
2. Verify the WebSocket URL in the chat component
3. Check browser console for connection errors

## Adding a New Model

To add a new AI model to the system:

1. Update the `models.ts` file with the new model details
2. Ensure the WebSocket server supports the new model
3. Test creating a chat with the new model

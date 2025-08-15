# Chat Schema Migration Instructions

Since the Supabase CLI is not available on this system, please follow these steps to apply the chat schema migrations:

## Option 1: Using Supabase Web Interface

1. **Access the Supabase Dashboard**

   - Go to https://app.supabase.com
   - Login to your account
   - Select the "staidium3" project

2. **Open the SQL Editor**

   - In the left sidebar, click on "SQL Editor"
   - Click "New query" to create a new SQL query

3. **Paste the Migration SQL**

   - Copy the contents of the combined migration file:
   - `/home/will/Projects/haive/ft/staidium3/supabase/migrations/20250503124500_chat_schema_and_policies.sql`
   - Paste it into the SQL editor

4. **Execute the Migration**

   - Click the "Run" button to execute the SQL
   - This will create the chats schema and all tables

5. **Verify the Migration**
   - Go to "Table Editor" in the sidebar
   - The "chats" schema should now be visible with all tables:
     - threads
     - messages
     - attachments
     - votes
     - team_access
     - documents
     - suggestions
   - The public views should also be created:
     - chat_threads
     - chat_messages

## Option 2: Using Supabase CLI (For Future Reference)

If you install the Supabase CLI in the future, you can run:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Push the migrations
supabase db push
```

## Troubleshooting

If you encounter any errors during migration:

1. **Schema Already Exists**

   - If the chats schema already exists, you might see errors
   - You can modify the script to use `DROP SCHEMA IF EXISTS chats CASCADE;` at the beginning

2. **Permission Issues**

   - Ensure you have the necessary permissions in Supabase
   - You might need admin access to create schemas and RLS policies

3. **Dependencies**
   - Make sure the auth.users table exists as it's referenced by many tables

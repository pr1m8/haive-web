# Database Schema Documentation

This document provides a comprehensive overview of the Supabase database schema used in the Staidium application.

## Database Overview

The application uses Supabase (PostgreSQL) with the following key features:
- Row-Level Security (RLS) for data protection
- Real-time subscriptions for live updates
- Generated TypeScript types for type safety
- Automatic timestamps and UUID generation

## Core Tables

### User Management

#### `profiles`
Extends Supabase auth.users with additional profile data.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

### Chat System

#### `chat_threads`
Stores chat conversation threads.

```sql
CREATE TABLE chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  model TEXT DEFAULT 'gpt-4o',
  visibility TEXT DEFAULT 'private' CHECK (visibility IN ('public', 'private', 'team')),
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_chat_threads_user_id ON chat_threads(user_id),
  INDEX idx_chat_threads_created_at ON chat_threads(created_at DESC)
);

-- RLS Policies
CREATE POLICY "Users can view own threads" ON chat_threads
  FOR SELECT USING (
    auth.uid() = user_id OR 
    visibility = 'public' OR
    (visibility = 'team' AND team_id IN (
      SELECT team_id FROM team_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can create own threads" ON chat_threads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own threads" ON chat_threads
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own threads" ON chat_threads
  FOR DELETE USING (auth.uid() = user_id);
```

#### `chat_messages`
Stores individual messages within threads.

```sql
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'function')),
  content TEXT NOT NULL,
  model TEXT,
  parent_message_id UUID REFERENCES chat_messages(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_chat_messages_thread_id ON chat_messages(thread_id),
  INDEX idx_chat_messages_created_at ON chat_messages(created_at)
);

-- RLS based on thread access
CREATE POLICY "Users can view messages in accessible threads" ON chat_messages
  FOR SELECT USING (
    thread_id IN (
      SELECT id FROM chat_threads WHERE 
      auth.uid() = user_id OR 
      visibility = 'public' OR
      (visibility = 'team' AND team_id IN (
        SELECT team_id FROM team_members WHERE user_id = auth.uid()
      ))
    )
  );
```

#### `chat_votes`
Tracks user votes on messages.

```sql
CREATE TABLE chat_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  value TEXT NOT NULL CHECK (value IN ('up', 'down')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure one vote per user per message
  UNIQUE(message_id, user_id),
  
  -- Indexes
  INDEX idx_chat_votes_message_id ON chat_votes(message_id)
);
```

#### `chat_documents`
Stores documents generated from chats.

```sql
CREATE TABLE chat_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  kind TEXT DEFAULT 'text' CHECK (kind IN ('text', 'code', 'markdown', 'json')),
  language TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_chat_documents_thread_id ON chat_documents(thread_id)
);
```

#### `chat_attachments`
Handles file attachments in chats.

```sql
CREATE TABLE chat_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES chat_messages(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_url TEXT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_chat_attachments_message_id ON chat_attachments(message_id)
);
```

### Team Collaboration

#### `teams`
Organization units for collaboration.

```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_teams_slug ON teams(slug)
);
```

#### `team_members`
Team membership tracking.

```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique membership
  UNIQUE(team_id, user_id),
  
  -- Indexes
  INDEX idx_team_members_team_id ON team_members(team_id),
  INDEX idx_team_members_user_id ON team_members(user_id)
);
```

### API Management

#### `api_keys`
Stores user API keys for external access.

```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL, -- First 7 chars for identification
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_api_keys_user_id ON api_keys(user_id),
  INDEX idx_api_keys_key_hash ON api_keys(key_hash)
);

-- RLS Policies
CREATE POLICY "Users can view own API keys" ON api_keys
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own API keys" ON api_keys
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API keys" ON api_keys
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own API keys" ON api_keys
  FOR DELETE USING (auth.uid() = user_id);
```

### Models & Marketplace

#### `models`
AI model registry.

```sql
CREATE TABLE models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  model_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  context_length INTEGER,
  input_price_per_1k DECIMAL(10, 6),
  output_price_per_1k DECIMAL(10, 6),
  capabilities TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Ensure unique model per provider
  UNIQUE(provider, model_id),
  
  -- Indexes
  INDEX idx_models_provider ON models(provider),
  INDEX idx_models_is_active ON models(is_active)
);
```

#### `user_model_preferences`
User's preferred models and settings.

```sql
CREATE TABLE user_model_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  model_id UUID REFERENCES models(id) ON DELETE CASCADE,
  is_favorite BOOLEAN DEFAULT false,
  custom_settings JSONB DEFAULT '{}'::jsonb,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Unique preference per user per model
  UNIQUE(user_id, model_id),
  
  -- Indexes
  INDEX idx_user_model_preferences_user_id ON user_model_preferences(user_id)
);
```

### Usage Tracking

#### `usage_logs`
Tracks API and model usage for billing and analytics.

```sql
CREATE TABLE usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  model_id UUID REFERENCES models(id),
  thread_id UUID REFERENCES chat_threads(id) ON DELETE SET NULL,
  message_id UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER GENERATED ALWAYS AS (input_tokens + output_tokens) STORED,
  cost DECIMAL(10, 6),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Indexes
  INDEX idx_usage_logs_user_id ON usage_logs(user_id),
  INDEX idx_usage_logs_created_at ON usage_logs(created_at DESC)
);
```

### Integrations

#### `oauth_connections`
Stores OAuth provider connections.

```sql
CREATE TABLE oauth_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Unique connection per provider
  UNIQUE(user_id, provider),
  
  -- Indexes
  INDEX idx_oauth_connections_user_id ON oauth_connections(user_id)
);
```

## Database Functions

### Automatic Updated Timestamps

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  
-- Repeat for other tables...
```

### Thread Title Generation

```sql
CREATE OR REPLACE FUNCTION generate_thread_title(first_message TEXT)
RETURNS TEXT AS $$
BEGIN
  -- Extract first 50 chars or up to first line break
  RETURN CASE 
    WHEN position(E'\n' IN first_message) > 0 
    THEN substring(first_message FROM 1 FOR position(E'\n' IN first_message) - 1)
    ELSE substring(first_message FROM 1 FOR 50) || '...'
  END;
END;
$$ language 'plpgsql';
```

## Indexes Strategy

### Performance Indexes
- Primary keys (automatic B-tree index)
- Foreign keys for JOIN operations
- Timestamp columns for sorting
- Frequently queried columns

### Example Composite Indexes
```sql
-- For finding recent threads by user
CREATE INDEX idx_threads_user_created 
  ON chat_threads(user_id, created_at DESC);

-- For team member lookups
CREATE INDEX idx_team_members_user_team 
  ON team_members(user_id, team_id);
```

## Migration Strategy

### Creating Migrations
```bash
# Using Supabase CLI
supabase migration new <migration_name>

# Migration file structure
-- supabase/migrations/20240101000000_migration_name.sql
```

### Migration Best Practices
1. Always include rollback statements
2. Test migrations on development first
3. Use transactions for data migrations
4. Document breaking changes

### Example Migration
```sql
-- Migration: Add thread tags
BEGIN;

-- Add tags table
CREATE TABLE thread_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add junction table
CREATE TABLE thread_tag_relations (
  thread_id UUID REFERENCES chat_threads(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES thread_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (thread_id, tag_id)
);

-- Add indexes
CREATE INDEX idx_thread_tag_relations_thread_id 
  ON thread_tag_relations(thread_id);

COMMIT;
```

## Security Considerations

### Row-Level Security (RLS)
- Enable RLS on all user-data tables
- Define policies for CRUD operations
- Test policies thoroughly
- Use service role key sparingly

### Best Practices
1. **Principle of Least Privilege**: Users only access their own data
2. **Team-based Access**: Proper team membership validation
3. **Public Data**: Explicit visibility flags
4. **Audit Trail**: Track sensitive operations

## Performance Optimization

### Query Optimization
1. Use appropriate indexes
2. Avoid N+1 queries
3. Use database views for complex queries
4. Implement pagination

### Example Optimized Query
```sql
-- Get user's recent threads with message count
CREATE VIEW user_threads_with_stats AS
SELECT 
  t.*,
  COUNT(m.id) as message_count,
  MAX(m.created_at) as last_message_at
FROM chat_threads t
LEFT JOIN chat_messages m ON m.thread_id = t.id
WHERE t.user_id = auth.uid()
GROUP BY t.id
ORDER BY t.created_at DESC;
```

## Maintenance Tasks

### Regular Maintenance
1. **Vacuum**: Clean up deleted rows
2. **Analyze**: Update query planner statistics
3. **Reindex**: Rebuild indexes periodically
4. **Archive**: Move old data to archive tables

### Monitoring Queries
```sql
-- Table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Slow queries
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY total_time DESC
LIMIT 10;
```
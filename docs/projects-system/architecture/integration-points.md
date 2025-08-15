# Integration Points with Existing Systems

## Overview
How the projects system integrates with the existing Staidium chat application while maintaining clean separation and backward compatibility.

## Current System Analysis

### Existing Database Structure
```
chats.threads
├── id (UUID)
├── user_id (UUID) 
├── title (VARCHAR)
├── model_id (VARCHAR)
├── visibility (private/public/team)
├── created_at, updated_at, last_message_at
└── Relationships:
    ├── chats.messages (1:many)
    ├── chats.documents (1:many)
    ├── chats.attachments (via messages)
    └── chats.team_access (many:many with teams)
```

### Existing Chat Flow
1. User creates new chat thread
2. Messages added to thread
3. Documents can be attached to thread
4. Team access controls who can see thread
5. Thread appears in chat list/history

## Integration Strategy

### 1. Non-Destructive Integration
**Principle**: Existing chat system remains fully functional without projects

```sql
-- Existing chats.threads table remains unchanged
-- Projects system references chats via entity relationships
-- No foreign keys added to existing chat tables
-- Backward compatibility maintained 100%
```

### 2. Chat-Project Bridge Entity
Create project entities that reference existing chat threads:

```json
{
  "entity_type": "chat",
  "title": "Design Discussion",
  "description": "Frontend design planning session",
  "metadata": {
    "chat_thread_id": "existing-thread-uuid",
    "chat_schema": "chats", 
    "chat_table": "threads",
    "sync_title": true,
    "sync_description": false,
    "last_synced_at": "2025-06-30T10:30:00Z"
  }
}
```

### 3. Bi-Directional Synchronization

#### Chat → Project Sync
```sql
-- Function to sync chat updates to project entities
CREATE OR REPLACE FUNCTION projects.sync_chat_to_project()
RETURNS TRIGGER AS $$
DECLARE
    project_entity_id UUID;
BEGIN
    -- Find project entity referencing this chat
    SELECT id INTO project_entity_id
    FROM projects.entities
    WHERE entity_type = 'chat'
    AND metadata->>'chat_thread_id' = NEW.id::text;
    
    IF FOUND THEN
        -- Update project entity with chat changes
        UPDATE projects.entities
        SET 
            title = CASE 
                WHEN metadata->>'sync_title' = 'true' THEN NEW.title
                ELSE title
            END,
            metadata = metadata || jsonb_build_object(
                'message_count', (
                    SELECT COUNT(*) FROM chats.messages WHERE thread_id = NEW.id
                ),
                'last_activity', NEW.last_message_at,
                'last_synced_at', NOW()
            ),
            updated_at = NOW()
        WHERE id = project_entity_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on chat thread updates
CREATE TRIGGER sync_chat_to_project_trigger
    AFTER UPDATE ON chats.threads
    FOR EACH ROW EXECUTE FUNCTION projects.sync_chat_to_project();
```

#### Project → Chat Sync
```sql
-- Function to sync project updates back to chat
CREATE OR REPLACE FUNCTION projects.sync_project_to_chat()
RETURNS TRIGGER AS $$
DECLARE
    chat_thread_id UUID;
BEGIN
    IF NEW.entity_type = 'chat' AND NEW.metadata ? 'chat_thread_id' THEN
        chat_thread_id := (NEW.metadata->>'chat_thread_id')::UUID;
        
        -- Update chat thread if sync is enabled
        IF NEW.metadata->>'sync_title' = 'true' THEN
            UPDATE chats.threads
            SET title = NEW.title
            WHERE id = chat_thread_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on project entity updates
CREATE TRIGGER sync_project_to_chat_trigger
    AFTER UPDATE ON projects.entities
    FOR EACH ROW EXECUTE FUNCTION projects.sync_project_to_chat();
```

## Integration Patterns

### 1. Automatic Chat Referencing
When creating project entities that reference chats:

```typescript
// Service function to create chat reference
async function createChatReference(
  projectId: string, 
  chatThreadId: string,
  options: ChatReferenceOptions = {}
) {
  // Get chat thread details
  const chatThread = await supabase
    .from('chat_threads')
    .select('*')
    .eq('id', chatThreadId)
    .single();
  
  // Create project entity for chat
  const chatEntity = await supabase
    .from('entities')
    .insert({
      entity_type: 'chat',
      title: options.customTitle || chatThread.title,
      description: `Chat thread: ${chatThread.title}`,
      metadata: {
        chat_thread_id: chatThreadId,
        chat_schema: 'chats',
        chat_table: 'threads',
        sync_title: options.syncTitle ?? true,
        original_title: chatThread.title,
        created_from_chat: true
      },
      created_by: chatThread.user_id,
      owned_by: chatThread.user_id
    })
    .select()
    .single();
  
  // Create relationship: project references chat
  await supabase
    .from('relationships')
    .insert({
      relationship_type: 'references',
      from_entity_id: projectId,
      to_entity_id: chatEntity.id,
      properties: {
        reference_type: 'primary_discussion',
        auto_created: true,
        sync_enabled: true
      },
      created_by: chatThread.user_id
    });
  
  return chatEntity;
}
```

### 2. Project-Aware Chat Creation
Enhance chat creation to optionally link to projects:

```typescript
// Enhanced chat creation with project linking
async function createChatWithProject(
  chatData: CreateChatInput,
  projectId?: string
) {
  // Create chat thread normally
  const chatThread = await supabase
    .from('chat_threads')
    .insert(chatData)
    .select()
    .single();
  
  // If project specified, create reference
  if (projectId) {
    await createChatReference(projectId, chatThread.id, {
      syncTitle: true,
      customTitle: `${chatData.title} (Project Chat)`
    });
  }
  
  return chatThread;
}
```

### 3. Project Context in AI Calls
Inject project context into AI conversations:

```typescript
// Enhanced AI call with project context
async function callAIWithProjectContext(
  message: string,
  chatThreadId: string
) {
  // Find project context for this chat
  const projectContext = await getProjectContextForChat(chatThreadId);
  
  // Build enhanced prompt with project context
  const enhancedPrompt = buildPromptWithContext(message, projectContext);
  
  // Make AI call with enhanced context
  return await callAI(enhancedPrompt, {
    threadId: chatThreadId,
    projectId: projectContext?.projectId,
    customInstructions: projectContext?.instructions
  });
}

async function getProjectContextForChat(chatThreadId: string) {
  const query = `
    SELECT 
      p.id as project_id,
      p.title as project_title,
      p.metadata->>'custom_instructions' as instructions,
      p.metadata->>'project_type' as project_type,
      array_agg(DISTINCT pk.title) as knowledge_items
    FROM projects.entities chat_entity
    JOIN projects.relationships r ON r.to_entity_id = chat_entity.id
    JOIN projects.entities p ON p.id = r.from_entity_id
    LEFT JOIN projects.relationships pr ON pr.from_entity_id = p.id
    LEFT JOIN projects.entities pk ON pk.id = pr.to_entity_id AND pk.entity_type = 'document'
    WHERE chat_entity.entity_type = 'chat'
    AND chat_entity.metadata->>'chat_thread_id' = $1
    AND r.relationship_type = 'references'
    GROUP BY p.id, p.title, p.metadata
  `;
  
  return await supabase.rpc('execute_query', { query, params: [chatThreadId] });
}
```

## UI Integration Points

### 1. Enhanced Chat Interface
Update existing chat UI to show project context:

```typescript
// Chat component with project awareness
function ChatInterface({ threadId }: { threadId: string }) {
  const { projectContext } = useProjectContext(threadId);
  
  return (
    <div className="chat-interface">
      {/* Project context header */}
      {projectContext && (
        <ProjectContextHeader 
          project={projectContext}
          onNavigateToProject={() => router.push(`/projects/${projectContext.id}`)}
        />
      )}
      
      {/* Enhanced message input with project instructions */}
      <MessageInput
        threadId={threadId}
        customInstructions={projectContext?.instructions}
        projectKnowledge={projectContext?.knowledgeItems}
      />
      
      {/* Existing chat messages */}
      <MessagesList threadId={threadId} />
    </div>
  );
}
```

### 2. Project-Centric Navigation
Add project navigation to existing chat routes:

```typescript
// Enhanced routing with project awareness
const routes = [
  // Existing routes (unchanged)
  '/chat',
  '/chat/[id]',
  
  // New project routes
  '/projects',
  '/projects/[id]',
  '/projects/[id]/chats',
  '/projects/[id]/chats/[chatId]',
  '/projects/[id]/knowledge',
  '/projects/[id]/workflows'
];

// Enhanced chat page with project context
function ChatPage({ params }) {
  const { chatId, projectId } = params;
  
  return (
    <Layout>
      {/* Project breadcrumb if in project context */}
      {projectId && (
        <ProjectBreadcrumb projectId={projectId} currentChat={chatId} />
      )}
      
      <ChatInterface 
        threadId={chatId} 
        projectContext={projectId ? { id: projectId } : undefined}
      />
    </Layout>
  );
}
```

### 3. Unified Search
Extend search to include both chats and projects:

```sql
-- Unified search across chats and projects
CREATE OR REPLACE VIEW projects.unified_search AS
SELECT 
    'chat' as source_type,
    t.id,
    t.title,
    t.created_at,
    t.updated_at,
    t.user_id,
    to_tsvector('english', t.title) as search_vector,
    '/chat/' || t.id as url
FROM chats.threads t
WHERE t.visibility = 'public' OR t.user_id = auth.uid()

UNION ALL

SELECT 
    'project' as source_type,
    e.id,
    e.title,
    e.created_at,
    e.updated_at,
    e.owned_by as user_id,
    e.content_vector as search_vector,
    '/projects/' || e.id as url
FROM projects.entities e
WHERE e.entity_type = 'project' 
AND (e.visibility = 'public' OR e.owned_by = auth.uid());
```

## Migration Strategy

### Phase 1: Parallel Systems
- Deploy projects system alongside existing chat system
- No changes to existing chat functionality
- Projects and chats operate independently

### Phase 2: Optional Integration
- Add project selection to new chat creation
- Enable project referencing for existing chats
- Maintain full backward compatibility

### Phase 3: Enhanced Features
- Project context in AI calls
- Unified search and navigation
- Advanced project-chat workflows

### Phase 4: Advanced Integration
- Automatic project suggestions for chats
- Smart project organization
- AI-powered project insights

## Data Migration

### Migrate Existing Chats (Optional)
```sql
-- Create project entities for orphaned chats
INSERT INTO projects.entities (
    entity_type, title, description, metadata, 
    created_by, owned_by, created_at
)
SELECT 
    'chat',
    t.title,
    'Migrated chat thread',
    jsonb_build_object(
        'chat_thread_id', t.id,
        'chat_schema', 'chats',
        'chat_table', 'threads',
        'migrated', true,
        'sync_title', false
    ),
    t.user_id,
    t.user_id,
    t.created_at
FROM chats.threads t
WHERE NOT EXISTS (
    SELECT 1 FROM projects.entities e
    WHERE e.entity_type = 'chat'
    AND e.metadata->>'chat_thread_id' = t.id::text
);
```

## Security Considerations

### 1. Permission Inheritance
```sql
-- Ensure project access implies chat access
CREATE POLICY "project_chat_access" ON chats.threads
    FOR SELECT USING (
        -- Existing permissions OR
        visibility = 'public' OR user_id = auth.uid() OR
        -- Project-based access
        EXISTS (
            SELECT 1 FROM projects.entities chat_entity
            JOIN projects.relationships r ON r.to_entity_id = chat_entity.id
            JOIN projects.entities project ON project.id = r.from_entity_id
            WHERE chat_entity.entity_type = 'chat'
            AND chat_entity.metadata->>'chat_thread_id' = threads.id::text
            AND (
                project.owned_by = auth.uid() OR
                project.visibility = 'public' OR
                EXISTS (
                    SELECT 1 FROM projects.team_access ta
                    JOIN public.team_members tm ON tm.team_id = ta.team_id
                    WHERE ta.entity_id = project.id 
                    AND tm.user_id = auth.uid()
                )
            )
        )
    );
```

### 2. Audit Trail Integration
```sql
-- Link project activities to chat activities
CREATE OR REPLACE FUNCTION projects.log_chat_activity()
RETURNS TRIGGER AS $$
DECLARE
    project_entity_id UUID;
BEGIN
    -- Find project entity for this chat
    SELECT id INTO project_entity_id
    FROM projects.entities
    WHERE entity_type = 'chat'
    AND metadata->>'chat_thread_id' = COALESCE(NEW.thread_id, OLD.thread_id)::text;
    
    IF FOUND THEN
        -- Log activity in projects system
        INSERT INTO projects.activities (
            entity_id, activity_type, action, metadata, user_id
        ) VALUES (
            project_entity_id,
            'chat_message',
            TG_OP::text,
            jsonb_build_object(
                'message_id', COALESCE(NEW.id, OLD.id),
                'chat_thread_id', COALESCE(NEW.thread_id, OLD.thread_id),
                'role', COALESCE(NEW.role, OLD.role)
            ),
            COALESCE(NEW.user_id, OLD.user_id)
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger on chat message changes
CREATE TRIGGER chat_activity_to_projects
    AFTER INSERT OR UPDATE OR DELETE ON chats.messages
    FOR EACH ROW EXECUTE FUNCTION projects.log_chat_activity();
```

---

**Status**: Integration strategy complete  
**Next**: TypeScript types for the entity system
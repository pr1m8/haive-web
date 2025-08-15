# Entity-Relationship Model

## Core Concept
Everything in the projects system is an **Entity** connected by **Relationships** in a directed graph structure.

## Entity Types

### Primary Entities
```
projects.entities
├── project          # Project containers
├── chat             # Reference to chats.threads
├── document         # Project documents/knowledge
├── workflow         # Process definitions
├── milestone        # Project milestones
├── task             # Individual tasks
└── resource         # External resources/links
```

### Entity Schema
```sql
CREATE TABLE projects.entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    
    -- Entity state
    status VARCHAR(50) DEFAULT 'active',
    visibility projects.visibility_type DEFAULT 'private',
    
    -- Ownership and permissions
    created_by UUID NOT NULL REFERENCES auth.users(id),
    owned_by UUID NOT NULL REFERENCES auth.users(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Soft delete
    deleted_at TIMESTAMP WITH TIME ZONE NULL
);
```

## Relationship Types

### Core Relationships
```
projects.relationships
├── contains         # A contains B (project → subproject)
├── references       # A references B (project → chat)
├── depends_on       # A depends on B (task → milestone)
├── relates_to       # General relationship
├── follows          # Sequential relationship (task → task)
├── blocks           # A blocks B (issue → task)
├── implements       # A implements B (task → requirement)
└── documents        # A documents B (document → project)
```

### Relationship Schema
```sql
CREATE TABLE projects.relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    relationship_type VARCHAR(50) NOT NULL,
    
    -- Graph edge definition
    from_entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    to_entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    
    -- Relationship metadata
    properties JSONB DEFAULT '{}',
    weight DECIMAL(5,2) DEFAULT 1.0,
    is_bidirectional BOOLEAN DEFAULT false,
    
    -- Relationship state
    status VARCHAR(50) DEFAULT 'active',
    
    -- Ownership
    created_by UUID NOT NULL REFERENCES auth.users(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Prevent self-references and duplicates
    CONSTRAINT no_self_reference CHECK (from_entity_id != to_entity_id),
    CONSTRAINT unique_relationship UNIQUE (from_entity_id, to_entity_id, relationship_type)
);
```

## Entity Type Implementations

### Project Entity
```json
{
  "entity_type": "project",
  "title": "Website Redesign",
  "description": "Complete overhaul of company website",
  "metadata": {
    "color": "#3B82F6",
    "icon": "globe",
    "project_type": "design",
    "priority": "high",
    "deadline": "2025-12-31",
    "budget": 50000,
    "custom_instructions": "Focus on mobile-first design...",
    "tags": ["design", "frontend", "user-experience"]
  }
}
```

### Chat Reference Entity
```json
{
  "entity_type": "chat",
  "title": "Design Discussion",
  "description": "Initial brainstorming session",
  "metadata": {
    "chat_thread_id": "uuid-of-chat-thread",
    "chat_schema": "chats",
    "chat_table": "threads",
    "participant_count": 3,
    "message_count": 47,
    "last_activity": "2025-06-30T10:30:00Z"
  }
}
```

### Document Entity
```json
{
  "entity_type": "document",
  "title": "Design Requirements",
  "description": "Detailed requirements document",
  "metadata": {
    "document_type": "requirements",
    "file_url": "s3://bucket/requirements.pdf",
    "file_size": 2048576,
    "mime_type": "application/pdf",
    "version": "1.2",
    "is_indexed": true,
    "embedding_status": "completed"
  }
}
```

### Workflow Entity
```json
{
  "entity_type": "workflow",
  "title": "Design Approval Process",
  "description": "Multi-stage design review workflow",
  "metadata": {
    "workflow_type": "approval",
    "stages": [
      {"name": "Draft", "duration_days": 5},
      {"name": "Review", "duration_days": 3},
      {"name": "Approval", "duration_days": 2}
    ],
    "current_stage": "Review",
    "assignees": ["user-id-1", "user-id-2"],
    "automation_rules": {}
  }
}
```

## Graph Patterns

### Project Hierarchy
```
Project: "Website Redesign" (entity)
├── contains → Subproject: "Frontend" (entity)
│   ├── contains → Task: "Create wireframes" (entity)
│   └── references → Chat: "Frontend Discussion" (entity)
├── contains → Subproject: "Backend" (entity)
└── documents → Document: "Requirements.pdf" (entity)
```

### Dependencies
```
Task: "Deploy Frontend" (entity)
├── depends_on → Task: "Complete Testing" (entity)
├── depends_on → Milestone: "Code Review Complete" (entity)
└── blocks → Task: "Launch Marketing" (entity)
```

### Workflows
```
Workflow: "Code Review Process" (entity)
├── contains → Task: "Create PR" (entity)
├── follows → Task: "Peer Review" (entity)
├── follows → Task: "Lead Approval" (entity)
└── implements → Document: "Review Guidelines" (entity)
```

## Graph Queries

### Find All Project Contents
```sql
WITH RECURSIVE project_tree AS (
    -- Start with project
    SELECT e.*, 0 as depth, ARRAY[e.id] as path
    FROM projects.entities e 
    WHERE e.id = $project_id
    
    UNION ALL
    
    -- Recursively find contained entities
    SELECT e.*, pt.depth + 1, pt.path || e.id
    FROM projects.entities e
    JOIN projects.relationships r ON r.to_entity_id = e.id
    JOIN project_tree pt ON pt.id = r.from_entity_id
    WHERE r.relationship_type = 'contains'
    AND NOT e.id = ANY(pt.path) -- Prevent cycles
)
SELECT * FROM project_tree ORDER BY depth, title;
```

### Find Chat References
```sql
SELECT DISTINCT e.*
FROM projects.entities e
JOIN projects.relationships r ON r.to_entity_id = e.id
WHERE r.from_entity_id = $project_id
AND r.relationship_type = 'references'
AND e.entity_type = 'chat';
```

### Find Dependencies
```sql
SELECT 
    from_e.title as dependent_task,
    to_e.title as dependency,
    r.properties->>'deadline' as deadline
FROM projects.relationships r
JOIN projects.entities from_e ON from_e.id = r.from_entity_id
JOIN projects.entities to_e ON to_e.id = r.to_entity_id
WHERE r.relationship_type = 'depends_on'
AND from_e.id = $task_id;
```

## Benefits of This Model

### 1. Ultimate Flexibility
- Any entity can relate to any other entity
- New relationship types added without schema changes
- Complex graph patterns supported natively

### 2. Consistent Patterns
- All components follow same entity-relationship model
- Uniform access control and metadata handling
- Consistent querying patterns across all features

### 3. Extensibility
- New entity types added easily
- Relationship properties support custom metadata
- Plugin architecture for custom behaviors

### 4. Performance
- Proper indexing on entity types and relationships
- Materialized views for common graph patterns
- Efficient recursive queries with cycle detection

### 5. Integration
- Clean references to existing systems (chats, teams)
- No disruption to existing functionality
- Gradual migration path

---

**Next**: Design the complete database schema implementing this model
# Graph-Based Database Schema

## Schema Overview
Complete PostgreSQL schema implementing the entity-relationship graph model for the projects system.

## Core Schema Definition

### 1. Create Projects Schema
```sql
-- Create the projects schema
CREATE SCHEMA IF NOT EXISTS projects;

-- Create custom types
CREATE TYPE projects.visibility_type AS ENUM ('private', 'public', 'team');
CREATE TYPE projects.entity_status AS ENUM ('active', 'inactive', 'archived', 'deleted');
CREATE TYPE projects.relationship_status AS ENUM ('active', 'inactive', 'pending', 'completed');
```

### 2. Core Entities Table
```sql
CREATE TABLE projects.entities (
    -- Primary identification
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Entity classification
    entity_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Flexible metadata storage
    metadata JSONB DEFAULT '{}',
    
    -- Entity state
    status projects.entity_status DEFAULT 'active',
    visibility projects.visibility_type DEFAULT 'private',
    
    -- Ownership and permissions
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    owned_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Content and search
    content TEXT, -- For full-text search
    content_vector tsvector GENERATED ALWAYS AS (
        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || coalesce(content, ''))
    ) STORED,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Soft delete
    deleted_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    CONSTRAINT valid_entity_type CHECK (entity_type ~ '^[a-z_]+$'),
    CONSTRAINT not_deleted_when_active CHECK (
        (status != 'deleted') OR (deleted_at IS NOT NULL)
    )
);
```

### 3. Relationships Table
```sql
CREATE TABLE projects.relationships (
    -- Primary identification
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Relationship definition
    relationship_type VARCHAR(50) NOT NULL,
    
    -- Graph edge definition
    from_entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    to_entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    
    -- Relationship metadata
    properties JSONB DEFAULT '{}',
    weight DECIMAL(5,2) DEFAULT 1.0,
    is_bidirectional BOOLEAN DEFAULT false,
    
    -- Relationship state
    status projects.relationship_status DEFAULT 'active',
    
    -- Ownership and audit
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    CONSTRAINT no_self_reference CHECK (from_entity_id != to_entity_id),
    CONSTRAINT unique_active_relationship UNIQUE (from_entity_id, to_entity_id, relationship_type, status)
        DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT valid_relationship_type CHECK (relationship_type ~ '^[a-z_]+$'),
    CONSTRAINT valid_weight CHECK (weight >= 0 AND weight <= 100)
);
```

### 4. Entity Types Registry
```sql
CREATE TABLE projects.entity_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Type configuration
    schema_definition JSONB DEFAULT '{}', -- JSON schema for metadata
    default_properties JSONB DEFAULT '{}',
    allowed_relationships TEXT[] DEFAULT '{}',
    
    -- Type state
    is_active BOOLEAN DEFAULT true,
    is_system_type BOOLEAN DEFAULT false,
    
    -- Ownership
    created_by UUID REFERENCES auth.users(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. Relationship Types Registry
```sql
CREATE TABLE projects.relationship_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Type configuration
    is_bidirectional BOOLEAN DEFAULT false,
    allows_cycles BOOLEAN DEFAULT false,
    max_connections INT NULL, -- NULL = unlimited
    
    -- Valid entity type combinations
    from_entity_types TEXT[] DEFAULT '{}', -- Empty = any type
    to_entity_types TEXT[] DEFAULT '{}',   -- Empty = any type
    
    -- Type state
    is_active BOOLEAN DEFAULT true,
    is_system_type BOOLEAN DEFAULT false,
    
    -- Ownership
    created_by UUID REFERENCES auth.users(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 6. Team Access Control
```sql
CREATE TABLE projects.team_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    
    -- Access control
    access_level VARCHAR(50) DEFAULT 'view', -- view, edit, admin
    permissions JSONB DEFAULT '{}', -- Granular permissions
    
    -- Access state
    is_active BOOLEAN DEFAULT true,
    
    -- Ownership
    granted_by UUID NOT NULL REFERENCES auth.users(id),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    
    -- Constraints
    UNIQUE(entity_id, team_id)
);
```

### 7. Activity Logging
```sql
CREATE TABLE projects.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Activity context
    entity_id UUID REFERENCES projects.entities(id) ON DELETE CASCADE,
    relationship_id UUID REFERENCES projects.relationships(id) ON DELETE CASCADE,
    
    -- Activity details
    activity_type VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL, -- created, updated, deleted, connected, etc.
    
    -- Activity data
    old_data JSONB DEFAULT '{}',
    new_data JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    
    -- Context
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID NULL,
    ip_address INET NULL,
    user_agent TEXT NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT activity_has_target CHECK (
        entity_id IS NOT NULL OR relationship_id IS NOT NULL
    )
);
```

### 8. User Preferences
```sql
CREATE TABLE projects.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    
    -- User-specific entity state
    is_starred BOOLEAN DEFAULT false,
    is_pinned BOOLEAN DEFAULT false,
    is_hidden BOOLEAN DEFAULT false,
    
    -- Custom user data
    user_metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(user_id, entity_id)
);
```

## Indexes for Performance

### 1. Core Entity Indexes
```sql
-- Primary access patterns
CREATE INDEX idx_entities_type ON projects.entities(entity_type);
CREATE INDEX idx_entities_owner ON projects.entities(owned_by);
CREATE INDEX idx_entities_creator ON projects.entities(created_by);
CREATE INDEX idx_entities_status ON projects.entities(status);
CREATE INDEX idx_entities_visibility ON projects.entities(visibility);

-- Search and filtering
CREATE INDEX idx_entities_search ON projects.entities USING GIN(content_vector);
CREATE INDEX idx_entities_metadata ON projects.entities USING GIN(metadata);
CREATE INDEX idx_entities_created_at ON projects.entities(created_at DESC);
CREATE INDEX idx_entities_updated_at ON projects.entities(updated_at DESC);

-- Composite indexes for common queries
CREATE INDEX idx_entities_type_owner ON projects.entities(entity_type, owned_by);
CREATE INDEX idx_entities_type_status ON projects.entities(entity_type, status);
```

### 2. Relationship Indexes
```sql
-- Graph traversal
CREATE INDEX idx_relationships_from ON projects.relationships(from_entity_id);
CREATE INDEX idx_relationships_to ON projects.relationships(to_entity_id);
CREATE INDEX idx_relationships_type ON projects.relationships(relationship_type);
CREATE INDEX idx_relationships_status ON projects.relationships(status);

-- Bidirectional lookups
CREATE INDEX idx_relationships_bidirectional ON projects.relationships(from_entity_id, to_entity_id);
CREATE INDEX idx_relationships_reverse ON projects.relationships(to_entity_id, from_entity_id);

-- Complex queries
CREATE INDEX idx_relationships_type_status ON projects.relationships(relationship_type, status);
CREATE INDEX idx_relationships_from_type ON projects.relationships(from_entity_id, relationship_type);
CREATE INDEX idx_relationships_to_type ON projects.relationships(to_entity_id, relationship_type);

-- Performance optimization
CREATE INDEX idx_relationships_weight ON projects.relationships(weight DESC);
CREATE INDEX idx_relationships_created ON projects.relationships(created_at DESC);
```

### 3. Access Control Indexes
```sql
CREATE INDEX idx_team_access_entity ON projects.team_access(entity_id);
CREATE INDEX idx_team_access_team ON projects.team_access(team_id);
CREATE INDEX idx_team_access_level ON projects.team_access(access_level);
CREATE INDEX idx_team_access_active ON projects.team_access(is_active);
```

### 4. Activity and Preferences Indexes
```sql
CREATE INDEX idx_activities_entity ON projects.activities(entity_id);
CREATE INDEX idx_activities_user ON projects.activities(user_id);
CREATE INDEX idx_activities_type ON projects.activities(activity_type);
CREATE INDEX idx_activities_created ON projects.activities(created_at DESC);

CREATE INDEX idx_user_preferences_user ON projects.user_preferences(user_id);
CREATE INDEX idx_user_preferences_entity ON projects.user_preferences(entity_id);
CREATE INDEX idx_user_preferences_starred ON projects.user_preferences(user_id, is_starred) WHERE is_starred = true;
```

## Triggers and Functions

### 1. Update Timestamps
```sql
CREATE OR REPLACE FUNCTION projects.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to relevant tables
CREATE TRIGGER update_entities_updated_at 
    BEFORE UPDATE ON projects.entities 
    FOR EACH ROW EXECUTE FUNCTION projects.update_updated_at_column();

CREATE TRIGGER update_relationships_updated_at 
    BEFORE UPDATE ON projects.relationships 
    FOR EACH ROW EXECUTE FUNCTION projects.update_updated_at_column();
```

### 2. Activity Logging
```sql
CREATE OR REPLACE FUNCTION projects.log_entity_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO projects.activities (entity_id, activity_type, action, new_data, user_id)
        VALUES (NEW.id, NEW.entity_type, 'created', to_jsonb(NEW), NEW.created_by);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO projects.activities (entity_id, activity_type, action, old_data, new_data, user_id)
        VALUES (NEW.id, NEW.entity_type, 'updated', to_jsonb(OLD), to_jsonb(NEW), NEW.owned_by);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO projects.activities (entity_id, activity_type, action, old_data, user_id)
        VALUES (OLD.id, OLD.entity_type, 'deleted', to_jsonb(OLD), OLD.owned_by);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER entity_activity_trigger
    AFTER INSERT OR UPDATE OR DELETE ON projects.entities
    FOR EACH ROW EXECUTE FUNCTION projects.log_entity_activity();
```

### 3. Relationship Validation
```sql
CREATE OR REPLACE FUNCTION projects.validate_relationship()
RETURNS TRIGGER AS $$
DECLARE
    from_type TEXT;
    to_type TEXT;
    rel_config RECORD;
BEGIN
    -- Get entity types
    SELECT entity_type INTO from_type FROM projects.entities WHERE id = NEW.from_entity_id;
    SELECT entity_type INTO to_type FROM projects.entities WHERE id = NEW.to_entity_id;
    
    -- Get relationship type configuration
    SELECT * INTO rel_config 
    FROM projects.relationship_types 
    WHERE type_name = NEW.relationship_type AND is_active = true;
    
    -- Validate relationship type exists
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid relationship type: %', NEW.relationship_type;
    END IF;
    
    -- Validate entity type constraints
    IF array_length(rel_config.from_entity_types, 1) > 0 
       AND NOT (from_type = ANY(rel_config.from_entity_types)) THEN
        RAISE EXCEPTION 'Invalid from_entity_type % for relationship %', from_type, NEW.relationship_type;
    END IF;
    
    IF array_length(rel_config.to_entity_types, 1) > 0 
       AND NOT (to_type = ANY(rel_config.to_entity_types)) THEN
        RAISE EXCEPTION 'Invalid to_entity_type % for relationship %', to_type, NEW.relationship_type;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_relationship_trigger
    BEFORE INSERT OR UPDATE ON projects.relationships
    FOR EACH ROW EXECUTE FUNCTION projects.validate_relationship();
```

## Row-Level Security (RLS)

### 1. Entity Access Control
```sql
ALTER TABLE projects.entities ENABLE ROW LEVEL SECURITY;

-- Users can see their own entities
CREATE POLICY "entity_owner_access" ON projects.entities
    FOR ALL USING (owned_by = auth.uid() OR created_by = auth.uid());

-- Users can see public entities
CREATE POLICY "entity_public_access" ON projects.entities
    FOR SELECT USING (visibility = 'public' AND status = 'active');

-- Users can see team entities they have access to
CREATE POLICY "entity_team_access" ON projects.entities
    FOR SELECT USING (
        visibility = 'team' AND status = 'active' AND EXISTS (
            SELECT 1 FROM projects.team_access ta
            JOIN public.team_members tm ON tm.team_id = ta.team_id
            WHERE ta.entity_id = id 
            AND tm.user_id = auth.uid() 
            AND ta.is_active = true
        )
    );

-- Service role has full access
CREATE POLICY "entity_service_access" ON projects.entities
    FOR ALL USING (auth.role() = 'service_role');
```

### 2. Relationship Access Control
```sql
ALTER TABLE projects.relationships ENABLE ROW LEVEL SECURITY;

-- Users can manage relationships for entities they can access
CREATE POLICY "relationship_entity_access" ON projects.relationships
    FOR ALL USING (
        EXISTS (SELECT 1 FROM projects.entities WHERE id = from_entity_id) AND
        EXISTS (SELECT 1 FROM projects.entities WHERE id = to_entity_id)
    );

-- Service role has full access
CREATE POLICY "relationship_service_access" ON projects.relationships
    FOR ALL USING (auth.role() = 'service_role');
```

### 3. Additional Table Policies
```sql
-- Team access
ALTER TABLE projects.team_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "team_access_policy" ON projects.team_access
    FOR ALL USING (
        EXISTS (SELECT 1 FROM projects.entities WHERE id = entity_id) OR
        auth.role() = 'service_role'
    );

-- User preferences
ALTER TABLE projects.user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_preferences_policy" ON projects.user_preferences
    FOR ALL USING (user_id = auth.uid() OR auth.role() = 'service_role');

-- Activities (read-only for users)
ALTER TABLE projects.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activities_read_policy" ON projects.activities
    FOR SELECT USING (
        user_id = auth.uid() OR 
        EXISTS (SELECT 1 FROM projects.entities WHERE id = entity_id) OR
        auth.role() = 'service_role'
    );
```

## Initial Data

### 1. Core Entity Types
```sql
INSERT INTO projects.entity_types (type_name, display_name, description, is_system_type) VALUES
('project', 'Project', 'Main project container', true),
('chat', 'Chat Reference', 'Reference to chat thread', true),
('document', 'Document', 'Project document or file', true),
('workflow', 'Workflow', 'Process definition', true),
('task', 'Task', 'Individual task or action item', true),
('milestone', 'Milestone', 'Project milestone or checkpoint', true),
('resource', 'Resource', 'External resource or link', true),
('note', 'Note', 'Text note or memo', true);
```

### 2. Core Relationship Types
```sql
INSERT INTO projects.relationship_types (type_name, display_name, description, is_system_type) VALUES
('contains', 'Contains', 'Parent contains child entity', true),
('references', 'References', 'Entity references another entity', true),
('depends_on', 'Depends On', 'Entity depends on another entity', true),
('relates_to', 'Relates To', 'General relationship between entities', true),
('follows', 'Follows', 'Sequential relationship', true),
('blocks', 'Blocks', 'Entity blocks another entity', true),
('implements', 'Implements', 'Entity implements another entity', true),
('documents', 'Documents', 'Entity documents another entity', true);
```

---

**Status**: Complete schema definition ready for implementation  
**Next**: Create TypeScript types and integration points
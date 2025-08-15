-- Enhanced Projects Schema for Staidium
-- Extends existing chats schema to support Claude-style projects with subprojects

-- Enable UUID extension if not already enabled
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create projects table
CREATE TABLE IF NOT EXISTS chats.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    parent_project_id UUID REFERENCES chats.projects(id) ON DELETE CASCADE, -- For subprojects
    
    -- Basic project info
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT, -- Custom instructions for AI behavior
    
    -- Project settings
    visibility chats.visibility_type NOT NULL DEFAULT 'private',
    status VARCHAR(50) DEFAULT 'active', -- active, archived, template
    color VARCHAR(7) DEFAULT '#3B82F6', -- Hex color for UI
    icon VARCHAR(50) DEFAULT 'folder', -- Icon identifier
    
    -- Project metadata
    tags TEXT[] DEFAULT '{}', -- Array of tags for organization
    project_type VARCHAR(50) DEFAULT 'general', -- general, coding, research, etc.
    template_id UUID REFERENCES chats.projects(id), -- If created from template
    
    -- Hierarchy tracking
    path TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN parent_project_id IS NULL THEN id::text
            ELSE parent_project_id::text || '/' || id::text
        END
    ) STORED,
    depth INT GENERATED ALWAYS AS (
        CASE 
            WHEN parent_project_id IS NULL THEN 0
            ELSE array_length(string_to_array(path, '/'), 1) - 1
        END
    ) STORED,
    
    -- Collaboration and access
    is_starred BOOLEAN DEFAULT false,
    is_pinned BOOLEAN DEFAULT false,
    
    -- Activity tracking
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    thread_count INT DEFAULT 0,
    message_count INT DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create project knowledge base table
CREATE TABLE IF NOT EXISTS chats.project_knowledge (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES chats.projects(id) ON DELETE CASCADE,
    
    -- Knowledge item details
    title VARCHAR(255) NOT NULL,
    content TEXT,
    file_name VARCHAR(255),
    file_type VARCHAR(100),
    file_size BIGINT,
    file_url TEXT,
    
    -- Knowledge metadata
    knowledge_type VARCHAR(50) DEFAULT 'document', -- document, code, image, etc.
    mime_type VARCHAR(100),
    tags TEXT[] DEFAULT '{}',
    
    -- Processing status
    is_indexed BOOLEAN DEFAULT false,
    embedding_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Link threads to projects
ALTER TABLE chats.threads 
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES chats.projects(id) ON DELETE SET NULL;

-- Create project team access table
CREATE TABLE IF NOT EXISTS chats.project_team_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES chats.projects(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    access_level VARCHAR(50) DEFAULT 'view', -- view, edit, admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, team_id)
);

-- Create project favorites/bookmarks table
CREATE TABLE IF NOT EXISTS chats.project_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES chats.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, user_id)
);

-- Create project activity log table
CREATE TABLE IF NOT EXISTS chats.project_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES chats.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Activity details
    activity_type VARCHAR(50) NOT NULL, -- created, updated, thread_added, file_uploaded, etc.
    entity_type VARCHAR(50), -- thread, message, file, etc.
    entity_id UUID,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON chats.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_parent_id ON chats.projects(parent_project_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON chats.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_visibility ON chats.projects(visibility);
CREATE INDEX IF NOT EXISTS idx_projects_path ON chats.projects USING GIST(path);
CREATE INDEX IF NOT EXISTS idx_projects_tags ON chats.projects USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_project_knowledge_project_id ON chats.project_knowledge(project_id);
CREATE INDEX IF NOT EXISTS idx_project_knowledge_type ON chats.project_knowledge(knowledge_type);
CREATE INDEX IF NOT EXISTS idx_threads_project_id ON chats.threads(project_id);
CREATE INDEX IF NOT EXISTS idx_project_activities_project_id ON chats.project_activities(project_id);
CREATE INDEX IF NOT EXISTS idx_project_activities_user_id ON chats.project_activities(user_id);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON chats.projects 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_knowledge_updated_at 
    BEFORE UPDATE ON chats.project_knowledge 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update project activity
CREATE OR REPLACE FUNCTION update_project_activity()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE chats.projects 
    SET last_activity_at = NOW()
    WHERE id = COALESCE(NEW.project_id, OLD.project_id);
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Triggers to update project activity
CREATE TRIGGER update_project_activity_on_thread_change
    AFTER INSERT OR UPDATE OR DELETE ON chats.threads
    FOR EACH ROW 
    WHEN (NEW.project_id IS NOT NULL OR OLD.project_id IS NOT NULL)
    EXECUTE FUNCTION update_project_activity();

-- Create function to update project stats
CREATE OR REPLACE FUNCTION update_project_stats()
RETURNS TRIGGER AS $$
DECLARE
    proj_id UUID;
BEGIN
    -- Get project_id from thread
    proj_id := COALESCE(NEW.project_id, OLD.project_id);
    
    IF proj_id IS NOT NULL THEN
        UPDATE chats.projects 
        SET 
            thread_count = (
                SELECT COUNT(*) 
                FROM chats.threads 
                WHERE project_id = proj_id
            ),
            message_count = (
                SELECT COUNT(*) 
                FROM chats.messages m 
                JOIN chats.threads t ON t.id = m.thread_id 
                WHERE t.project_id = proj_id
            ),
            last_activity_at = NOW()
        WHERE id = proj_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Triggers to update project stats
CREATE TRIGGER update_project_stats_on_thread
    AFTER INSERT OR UPDATE OR DELETE ON chats.threads
    FOR EACH ROW EXECUTE FUNCTION update_project_stats();

CREATE TRIGGER update_project_stats_on_message
    AFTER INSERT OR DELETE ON chats.messages
    FOR EACH ROW EXECUTE FUNCTION update_project_stats();

-- Row Level Security (RLS) Policies

-- Enable RLS on all project tables
ALTER TABLE chats.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats.project_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats.project_team_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats.project_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats.project_activities ENABLE ROW LEVEL SECURITY;

-- Projects RLS policies
CREATE POLICY "Users can view their own projects" ON chats.projects
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view public projects" ON chats.projects
    FOR SELECT USING (visibility = 'public');

CREATE POLICY "Users can view team projects they have access to" ON chats.projects
    FOR SELECT USING (
        visibility = 'team' AND (
            user_id = auth.uid() OR
            EXISTS (
                SELECT 1 FROM chats.project_team_access pta
                JOIN public.team_members tm ON tm.team_id = pta.team_id
                WHERE pta.project_id = id AND tm.user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can insert their own projects" ON chats.projects
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own projects" ON chats.projects
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own projects" ON chats.projects
    FOR DELETE USING (user_id = auth.uid());

-- Project knowledge RLS policies
CREATE POLICY "Users can access knowledge for accessible projects" ON chats.project_knowledge
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM chats.projects p 
            WHERE p.id = project_id AND (
                p.user_id = auth.uid() OR
                p.visibility = 'public' OR
                (p.visibility = 'team' AND EXISTS (
                    SELECT 1 FROM chats.project_team_access pta
                    JOIN public.team_members tm ON tm.team_id = pta.team_id
                    WHERE pta.project_id = p.id AND tm.user_id = auth.uid()
                ))
            )
        )
    );

CREATE POLICY "Users can manage knowledge for their projects" ON chats.project_knowledge
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM chats.projects p 
            WHERE p.id = project_id AND p.user_id = auth.uid()
        )
    );

-- Project bookmarks RLS policies
CREATE POLICY "Users can manage their own bookmarks" ON chats.project_bookmarks
    FOR ALL USING (user_id = auth.uid());

-- Project activities RLS policies
CREATE POLICY "Users can view activities for accessible projects" ON chats.project_activities
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM chats.projects p 
            WHERE p.id = project_id AND (
                p.user_id = auth.uid() OR
                p.visibility = 'public' OR
                (p.visibility = 'team' AND EXISTS (
                    SELECT 1 FROM chats.project_team_access pta
                    JOIN public.team_members tm ON tm.team_id = pta.team_id
                    WHERE pta.project_id = p.id AND tm.user_id = auth.uid()
                ))
            )
        )
    );

-- Service role policies (for system operations)
CREATE POLICY "Service role can manage all project data" ON chats.projects
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage all project knowledge" ON chats.project_knowledge
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage all project activities" ON chats.project_activities
    FOR ALL USING (auth.role() = 'service_role');

-- Create views for easier access
CREATE OR REPLACE VIEW chats.project_tree AS
WITH RECURSIVE project_hierarchy AS (
    -- Base case: root projects
    SELECT 
        id,
        user_id,
        parent_project_id,
        title,
        description,
        visibility,
        status,
        depth,
        path,
        ARRAY[title] as title_path,
        1 as level
    FROM chats.projects 
    WHERE parent_project_id IS NULL
    
    UNION ALL
    
    -- Recursive case: subprojects
    SELECT 
        p.id,
        p.user_id,
        p.parent_project_id,
        p.title,
        p.description,
        p.visibility,
        p.status,
        p.depth,
        p.path,
        ph.title_path || p.title,
        ph.level + 1
    FROM chats.projects p
    JOIN project_hierarchy ph ON p.parent_project_id = ph.id
)
SELECT * FROM project_hierarchy;

-- Create a view for project statistics
CREATE OR REPLACE VIEW chats.project_stats AS
SELECT 
    p.id,
    p.title,
    p.user_id,
    p.thread_count,
    p.message_count,
    p.last_activity_at,
    p.created_at,
    COUNT(DISTINCT sp.id) as subproject_count,
    COUNT(DISTINCT pk.id) as knowledge_item_count,
    COUNT(DISTINCT pb.id) as bookmark_count
FROM chats.projects p
LEFT JOIN chats.projects sp ON sp.parent_project_id = p.id
LEFT JOIN chats.project_knowledge pk ON pk.project_id = p.id
LEFT JOIN chats.project_bookmarks pb ON pb.project_id = p.id
GROUP BY p.id, p.title, p.user_id, p.thread_count, p.message_count, p.last_activity_at, p.created_at;

-- Sample data for testing (optional)
-- INSERT INTO chats.projects (user_id, title, description, instructions, visibility, project_type) VALUES
-- (auth.uid(), 'My First Project', 'A sample project to test the system', 'Be helpful and concise in all responses.', 'private', 'general');
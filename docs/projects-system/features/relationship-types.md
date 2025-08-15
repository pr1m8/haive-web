# Relationship Types and Graph Patterns

## Core Relationship Types

### 1. Hierarchical Relationships

#### `contains`
- **Purpose**: Parent-child hierarchical relationships
- **Direction**: Unidirectional (parent → child)
- **Allows Cycles**: No
- **Use Cases**: Project → Subproject, Project → Task, Workflow → Step
- **Properties**: `order`, `position`, `inheritance_rules`

```json
{
  "relationship_type": "contains",
  "from_entity": "project-uuid",
  "to_entity": "subproject-uuid", 
  "properties": {
    "order": 1,
    "position": "first",
    "inherits_permissions": true,
    "cascade_delete": false
  }
}
```

#### `part_of` (Inverse of contains)
- **Purpose**: Child pointing to parent
- **Direction**: Unidirectional (child → parent)
- **Auto-created**: When `contains` relationship is created
- **Use Cases**: Navigation, breadcrumbs, permission inheritance

### 2. Reference Relationships

#### `references`
- **Purpose**: General reference between entities
- **Direction**: Unidirectional
- **Allows Cycles**: Yes
- **Use Cases**: Project → Chat, Document → Project, Task → Resource
- **Properties**: `reference_type`, `context`, `strength`

```json
{
  "relationship_type": "references",
  "from_entity": "project-uuid",
  "to_entity": "chat-uuid",
  "properties": {
    "reference_type": "primary_discussion",
    "context": "Design planning session for website redesign",
    "strength": 0.9,
    "auto_sync": true
  }
}
```

#### `documents`
- **Purpose**: Documentation relationships
- **Direction**: Unidirectional (document → documented entity)
- **Use Cases**: Requirements → Project, Notes → Meeting, Spec → Feature
- **Properties**: `document_type`, `version`, `completion_status`

### 3. Dependency Relationships

#### `depends_on`
- **Purpose**: Hard dependencies between entities
- **Direction**: Unidirectional (dependent → dependency)
- **Allows Cycles**: No (enforced by validation)
- **Use Cases**: Task dependencies, milestone prerequisites
- **Properties**: `dependency_type`, `criticality`, `estimated_delay`

```json
{
  "relationship_type": "depends_on",
  "from_entity": "task-deploy-uuid",
  "to_entity": "task-testing-uuid",
  "properties": {
    "dependency_type": "finish_to_start",
    "criticality": "high",
    "estimated_delay_hours": 24,
    "can_parallel": false
  }
}
```

#### `blocks`
- **Purpose**: Blocking relationships
- **Direction**: Unidirectional (blocker → blocked)
- **Use Cases**: Issues blocking tasks, dependencies preventing progress
- **Properties**: `block_reason`, `severity`, `estimated_resolution`

#### `enables`
- **Purpose**: Soft enabling relationships
- **Direction**: Unidirectional (enabler → enabled)
- **Use Cases**: Feature enables workflow, tool enables task
- **Properties**: `enablement_type`, `benefit_score`

### 4. Sequential Relationships

#### `follows`
- **Purpose**: Sequential order between entities
- **Direction**: Unidirectional (successor → predecessor)
- **Use Cases**: Task sequences, workflow steps, phases
- **Properties**: `sequence_number`, `transition_condition`, `delay`

```json
{
  "relationship_type": "follows",
  "from_entity": "task-review-uuid",
  "to_entity": "task-development-uuid",
  "properties": {
    "sequence_number": 2,
    "transition_condition": "approval_received",
    "delay_hours": 0,
    "can_overlap": false
  }
}
```

#### `precedes`
- **Purpose**: Inverse of follows
- **Auto-created**: When `follows` relationship is created

### 5. Implementation Relationships

#### `implements`
- **Purpose**: Implementation relationships
- **Direction**: Unidirectional (implementation → specification)
- **Use Cases**: Task → Requirement, Feature → Spec, Code → Design
- **Properties**: `implementation_status`, `completeness`, `validation`

#### `validates`
- **Purpose**: Validation relationships
- **Direction**: Unidirectional (validator → validated)
- **Use Cases**: Test → Feature, Review → Code, QA → Requirement

### 6. Collaboration Relationships

#### `collaborates_with`
- **Purpose**: Collaborative relationships between entities
- **Direction**: Bidirectional
- **Use Cases**: Cross-team projects, shared resources
- **Properties**: `collaboration_type`, `responsibility_split`, `communication_channel`

#### `delegates_to`
- **Purpose**: Delegation relationships
- **Direction**: Unidirectional (delegator → delegate)
- **Use Cases**: Task delegation, responsibility transfer
- **Properties**: `delegation_scope`, `authority_level`, `deadline`

### 7. Temporal Relationships

#### `triggers`
- **Purpose**: Event-driven relationships
- **Direction**: Unidirectional (trigger → triggered)
- **Use Cases**: Event → Action, Milestone → Notification
- **Properties**: `trigger_condition`, `delay`, `repeat_pattern`

#### `scheduled_with`
- **Purpose**: Scheduling relationships
- **Direction**: Bidirectional
- **Use Cases**: Meeting scheduling, resource booking
- **Properties**: `start_time`, `duration`, `priority`

## Graph Pattern Examples

### 1. Project Hierarchy
```
Project: "Website Redesign"
├── contains → Subproject: "Frontend Development"
│   ├── contains → Task: "Create Component Library"
│   ├── contains → Task: "Implement Design System" 
│   └── references → Chat: "Frontend Team Discussion"
├── contains → Subproject: "Backend Development"
│   ├── depends_on → Subproject: "Frontend Development"
│   └── contains → Task: "API Development"
└── documents → Document: "Project Requirements"
```

### 2. Workflow Dependencies
```
Workflow: "Feature Development"
├── contains → Task: "Design Review"
├── contains → Task: "Development"
│   ├── depends_on → Task: "Design Review"
│   └── follows → Task: "Design Review"
├── contains → Task: "Testing"
│   ├── depends_on → Task: "Development"
│   └── follows → Task: "Development"
└── contains → Task: "Deployment"
    ├── depends_on → Task: "Testing"
    └── follows → Task: "Testing"
```

### 3. Cross-Project Collaboration
```
Project A: "Mobile App"
├── collaborates_with → Project B: "API Backend"
├── depends_on → Project C: "Design System"
└── references → Chat: "Cross-Team Coordination"

Project B: "API Backend"
├── implements → Document: "API Specification"
├── validates → Project A: "Mobile App"
└── documents → Document: "API Documentation"
```

### 4. Knowledge Graph
```
Document: "User Research"
├── documents → Project: "Website Redesign"
├── references → Chat: "User Interview Session"
├── triggers → Task: "Update Personas"
└── validates → Document: "Design Requirements"

Chat: "User Interview Session"
├── references → Document: "Interview Notes"
├── follows → Chat: "Planning Session"
└── triggers → Task: "Analysis Review"
```

## Relationship Validation Rules

### 1. Cycle Prevention
```sql
-- Prevent cycles in dependency chains
CREATE OR REPLACE FUNCTION projects.check_dependency_cycle()
RETURNS TRIGGER AS $$
BEGIN
    -- Use recursive CTE to detect cycles
    WITH RECURSIVE dependency_path AS (
        SELECT from_entity_id, to_entity_id, 1 as depth, 
               ARRAY[from_entity_id] as path
        FROM projects.relationships 
        WHERE relationship_type IN ('depends_on', 'blocks', 'contains')
        AND from_entity_id = NEW.to_entity_id
        
        UNION ALL
        
        SELECT r.from_entity_id, r.to_entity_id, dp.depth + 1,
               dp.path || r.from_entity_id
        FROM projects.relationships r
        JOIN dependency_path dp ON dp.to_entity_id = r.from_entity_id
        WHERE r.relationship_type IN ('depends_on', 'blocks', 'contains')
        AND dp.depth < 100 -- Prevent infinite recursion
        AND NOT r.from_entity_id = ANY(dp.path)
    )
    SELECT 1 FROM dependency_path 
    WHERE to_entity_id = NEW.from_entity_id
    LIMIT 1;
    
    IF FOUND THEN
        RAISE EXCEPTION 'Cycle detected in dependency relationship';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 2. Cardinality Constraints
```sql
-- Enforce maximum relationship counts
CREATE OR REPLACE FUNCTION projects.check_relationship_cardinality()
RETURNS TRIGGER AS $$
DECLARE
    max_count INT;
    current_count INT;
BEGIN
    -- Get max connections for this relationship type
    SELECT max_connections INTO max_count
    FROM projects.relationship_types
    WHERE type_name = NEW.relationship_type;
    
    IF max_count IS NOT NULL THEN
        SELECT COUNT(*) INTO current_count
        FROM projects.relationships
        WHERE from_entity_id = NEW.from_entity_id
        AND relationship_type = NEW.relationship_type
        AND status = 'active';
        
        IF current_count >= max_count THEN
            RAISE EXCEPTION 'Maximum % relationships exceeded for entity %', 
                NEW.relationship_type, NEW.from_entity_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### 3. Entity Type Compatibility
```sql
-- Validate entity type combinations
CREATE OR REPLACE FUNCTION projects.check_entity_compatibility()
RETURNS TRIGGER AS $$
DECLARE
    from_type TEXT;
    to_type TEXT;
    allowed_from TEXT[];
    allowed_to TEXT[];
BEGIN
    -- Get entity types
    SELECT entity_type INTO from_type 
    FROM projects.entities WHERE id = NEW.from_entity_id;
    
    SELECT entity_type INTO to_type 
    FROM projects.entities WHERE id = NEW.to_entity_id;
    
    -- Get allowed types for this relationship
    SELECT from_entity_types, to_entity_types 
    INTO allowed_from, allowed_to
    FROM projects.relationship_types
    WHERE type_name = NEW.relationship_type;
    
    -- Check constraints
    IF array_length(allowed_from, 1) > 0 AND NOT (from_type = ANY(allowed_from)) THEN
        RAISE EXCEPTION 'Entity type % not allowed as source for relationship %', 
            from_type, NEW.relationship_type;
    END IF;
    
    IF array_length(allowed_to, 1) > 0 AND NOT (to_type = ANY(allowed_to)) THEN
        RAISE EXCEPTION 'Entity type % not allowed as target for relationship %', 
            to_type, NEW.relationship_type;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## Advanced Graph Queries

### 1. Find All Project Dependencies
```sql
WITH RECURSIVE project_dependencies AS (
    -- Direct dependencies
    SELECT 
        e1.id as project_id,
        e1.title as project_title,
        e2.id as dependency_id,
        e2.title as dependency_title,
        r.relationship_type,
        1 as depth
    FROM projects.entities e1
    JOIN projects.relationships r ON r.from_entity_id = e1.id
    JOIN projects.entities e2 ON r.to_entity_id = e2.id
    WHERE e1.id = $project_id
    AND r.relationship_type IN ('depends_on', 'blocks')
    AND r.status = 'active'
    
    UNION ALL
    
    -- Transitive dependencies
    SELECT 
        pd.project_id,
        pd.project_title,
        e2.id,
        e2.title,
        r.relationship_type,
        pd.depth + 1
    FROM project_dependencies pd
    JOIN projects.relationships r ON r.from_entity_id = pd.dependency_id
    JOIN projects.entities e2 ON r.to_entity_id = e2.id
    WHERE r.relationship_type IN ('depends_on', 'blocks')
    AND r.status = 'active'
    AND pd.depth < 10 -- Prevent deep recursion
)
SELECT * FROM project_dependencies ORDER BY depth, dependency_title;
```

### 2. Find Shortest Path Between Entities
```sql
WITH RECURSIVE entity_paths AS (
    -- Start from source entity
    SELECT 
        from_entity_id,
        to_entity_id,
        relationship_type,
        1 as distance,
        ARRAY[from_entity_id, to_entity_id] as path
    FROM projects.relationships
    WHERE from_entity_id = $source_id
    AND status = 'active'
    
    UNION ALL
    
    -- Extend paths
    SELECT 
        ep.from_entity_id,
        r.to_entity_id,
        r.relationship_type,
        ep.distance + 1,
        ep.path || r.to_entity_id
    FROM entity_paths ep
    JOIN projects.relationships r ON r.from_entity_id = ep.to_entity_id
    WHERE r.status = 'active'
    AND ep.distance < 6 -- Limit path length
    AND NOT r.to_entity_id = ANY(ep.path) -- Prevent cycles
)
SELECT * FROM entity_paths 
WHERE to_entity_id = $target_id 
ORDER BY distance 
LIMIT 1;
```

---

**Status**: Relationship types and patterns defined  
**Next**: Integration points with existing chat system
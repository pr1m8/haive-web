# Workflow Integration with Agent Architecture

## Strategy: Placeholder Logic Approach

Based on your workflow-builder patterns, we'll create **placeholder node types** in our projects system that can later be filled with specific agent architectures without changing the core flow.

## Core Integration Pattern

### 1. **Entity-Workflow Bridge**
```typescript
// Extend our entity system to support workflow nodes as entities
export interface WorkflowNodeEntity extends Entity {
  entity_type: 'workflow_node';
  node_metadata: {
    // ReactFlow node properties
    node_type: string; // 'input' | 'output' | 'process' | 'conditional' | 'code' | 'agent'
    position: { x: number; y: number };
    
    // Workflow-builder compatible data (placeholder)
    label: string;
    description?: string;
    required?: boolean;
    
    // Agent architecture placeholders (to be filled later)
    agent_config?: Record<string, any>;
    execution_context?: Record<string, any>;
    
    // Flow properties
    handles: {
      sources: Array<{ id: string; position: string }>;
      targets: Array<{ id: string; position: string }>;
    };
  };
}
```

### 2. **Workflow Container Entity**
```typescript
export interface WorkflowEntity extends Entity {
  entity_type: 'workflow';
  workflow_metadata: {
    // ReactFlow workflow properties
    viewport: { x: number; y: number; zoom: number };
    flow_config: Record<string, any>;
    
    // Execution state (placeholder for agent orchestration)
    execution_state: 'idle' | 'running' | 'paused' | 'completed' | 'error';
    current_node?: string;
    execution_history: Array<{
      node_id: string;
      timestamp: string;
      status: 'started' | 'completed' | 'error';
      result?: any;
    }>;
    
    // Agent architecture placeholders
    agent_orchestrator?: Record<string, any>;
    global_context?: Record<string, any>;
  };
}
```

## Node Type System (Placeholder Architecture)

### 1. **Core Node Types** (Based on workflow-builder)
```typescript
export type WorkflowNodeType = 
  | 'input'      // Data input (placeholder for agent input handling)
  | 'output'     // Data output (placeholder for agent output handling)  
  | 'process'    // Data processing (placeholder for agent processing)
  | 'conditional' // Conditional logic (placeholder for agent decision making)
  | 'code'       // Code execution (placeholder for agent code generation)
  | 'agent'      // Agent node (placeholder for specific agent types)
  | 'chat'       // Chat integration (links to existing chat system)
  | 'knowledge'  // Knowledge access (links to project knowledge base)
  | 'trigger';   // Event trigger (placeholder for agent event handling)

// Node data structure compatible with workflow-builder
export interface WorkflowNodeData {
  // Core properties (from workflow-builder)
  label: string;
  description?: string;
  required?: boolean;
  
  // Input node properties (placeholders)
  dataSource?: "manual" | "api" | "database" | "file" | "agent" | "chat" | "knowledge";
  sampleData?: string;
  
  // Output node properties (placeholders)
  outputType?: "console" | "api" | "database" | "file" | "agent" | "chat";
  outputFormat?: "json" | "csv" | "xml" | "text" | "natural_language";
  
  // Process node properties (agent placeholders)
  processType?: "transform" | "filter" | "aggregate" | "sort" | "agent_process" | "llm_call";
  processConfig?: string;
  
  // Agent-specific placeholders (to be filled with real agent config)
  agent_type?: string;
  agent_config?: Record<string, any>;
  llm_model?: string;
  system_prompt?: string;
  
  // Integration with projects system
  project_id?: string;
  chat_thread_id?: string;
  knowledge_base_ids?: string[];
}
```

### 2. **Relationship Mappings**
```sql
-- Map workflow connections to our relationship system
-- Flow edge = relationship between workflow nodes

-- When ReactFlow creates an edge:
-- source: node_a, target: node_b, type: "workflow_edge"
-- We create: 
INSERT INTO projects.relationships (
  relationship_type,
  from_entity_id,
  to_entity_id,
  properties
) VALUES (
  'follows', -- or 'triggers', 'processes_to', etc.
  source_node_entity_id,
  target_node_entity_id,
  jsonb_build_object(
    'edge_type', 'workflow_connection',
    'reactflow_edge_id', edge.id,
    'edge_data', edge.data
  )
);
```

## Implementation Strategy

### Phase 1: **Placeholder Node System** 🔄
Create workflow entities with placeholder node types that mirror your workflow-builder structure:

```typescript
// Service to create workflow with placeholder nodes
export async function createWorkflowFromTemplate(
  projectId: string,
  template: 'chat_workflow' | 'agent_workflow' | 'knowledge_workflow'
) {
  // Create workflow entity
  const workflow = await createEntity({
    entity_type: 'workflow',
    title: `${template} Workflow`,
    metadata: {
      workflow_type: template,
      execution_state: 'idle',
      node_count: 0
    }
  });

  // Create placeholder nodes based on template
  const nodes = await createPlaceholderNodes(workflow.id, template);
  
  return { workflow, nodes };
}

async function createPlaceholderNodes(workflowId: string, template: string) {
  const nodeTemplates = {
    chat_workflow: [
      { type: 'input', label: 'User Input', position: { x: 100, y: 100 } },
      { type: 'agent', label: 'LLM Processing', position: { x: 300, y: 100 } },
      { type: 'chat', label: 'Chat Response', position: { x: 500, y: 100 } }
    ],
    agent_workflow: [
      { type: 'trigger', label: 'Event Trigger', position: { x: 100, y: 100 } },
      { type: 'agent', label: 'Agent Decision', position: { x: 300, y: 100 } },
      { type: 'process', label: 'Execute Action', position: { x: 500, y: 100 } },
      { type: 'output', label: 'Result Output', position: { x: 700, y: 100 } }
    ],
    knowledge_workflow: [
      { type: 'input', label: 'Query Input', position: { x: 100, y: 100 } },
      { type: 'knowledge', label: 'Knowledge Search', position: { x: 300, y: 100 } },
      { type: 'agent', label: 'Context Processing', position: { x: 500, y: 100 } },
      { type: 'output', label: 'Enhanced Response', position: { x: 700, y: 100 } }
    ]
  };

  const nodes = [];
  for (const nodeTemplate of nodeTemplates[template]) {
    const node = await createEntity({
      entity_type: 'workflow_node',
      title: nodeTemplate.label,
      metadata: {
        node_type: nodeTemplate.type,
        position: nodeTemplate.position,
        // Placeholder data (compatible with workflow-builder)
        label: nodeTemplate.label,
        dataSource: nodeTemplate.type === 'input' ? 'manual' : undefined,
        outputType: nodeTemplate.type === 'output' ? 'console' : undefined,
        // Agent placeholders (to be filled later)
        agent_type: nodeTemplate.type === 'agent' ? 'placeholder_llm' : undefined
      }
    });

    // Link node to workflow
    await createRelationship({
      relationship_type: 'contains',
      from_entity_id: workflowId,
      to_entity_id: node.id
    });

    nodes.push(node);
  }

  return nodes;
}
```

### Phase 2: **ReactFlow Integration** 🔄
Create components that bridge our entity system with ReactFlow:

```typescript
// Convert project entities to ReactFlow nodes
export function entitiesToReactFlowNodes(entities: WorkflowNodeEntity[]): Node[] {
  return entities.map(entity => ({
    id: entity.id,
    type: entity.node_metadata.node_type,
    position: entity.node_metadata.position,
    data: {
      // Map entity metadata to workflow-builder compatible data
      label: entity.node_metadata.label,
      description: entity.description,
      // Include placeholders for agent config
      ...entity.node_metadata
    }
  }));
}

// Convert relationships to ReactFlow edges  
export function relationshipsToReactFlowEdges(relationships: Relationship[]): Edge[] {
  return relationships
    .filter(rel => rel.relationship_type === 'follows' || rel.relationship_type === 'triggers')
    .map(rel => ({
      id: rel.id,
      source: rel.from_entity_id,
      target: rel.to_entity_id,
      type: 'custom',
      data: rel.properties
    }));
}
```

### Phase 3: **Agent Architecture Hooks** 🔄
Prepare hooks for future agent integration:

```typescript
// Placeholder execution system (to be replaced with real agents)
export async function executeWorkflowNode(
  nodeEntity: WorkflowNodeEntity,
  context: Record<string, any>
): Promise<any> {
  const nodeType = nodeEntity.node_metadata.node_type;
  
  switch (nodeType) {
    case 'input':
      return handleInputNode(nodeEntity, context);
    case 'agent':
      return handleAgentNode(nodeEntity, context); // PLACEHOLDER
    case 'chat':
      return handleChatNode(nodeEntity, context);
    case 'knowledge':
      return handleKnowledgeNode(nodeEntity, context);
    default:
      return handleGenericNode(nodeEntity, context);
  }
}

// Placeholder agent execution (to be replaced)
async function handleAgentNode(node: WorkflowNodeEntity, context: any) {
  // PLACEHOLDER: This is where real agent architecture will go
  const agentConfig = node.node_metadata.agent_config || {};
  
  // Simulate agent processing for now
  return {
    status: 'completed',
    result: `Agent ${node.title} processed input`,
    agent_type: agentConfig.agent_type || 'placeholder',
    // This structure allows easy replacement with real agent results
    execution_metadata: {
      model_used: agentConfig.llm_model || 'placeholder-model',
      tokens_used: 100,
      execution_time_ms: 500
    }
  };
}
```

## Benefits of This Approach

### ✅ **Immediate Usability**
- Can start building workflows **right now** with placeholders
- Compatible with your existing workflow-builder UI patterns
- Integrates cleanly with projects system

### ✅ **Future-Proof Architecture**
- Node metadata structure **extensible** for any agent type
- Execution system **swappable** without changing UI
- Flow patterns **reusable** across different agent architectures

### ✅ **Clean Migration Path**
```typescript
// Phase 1: Placeholder
agent_config: {
  agent_type: 'placeholder_llm',
  model: 'gpt-4',
  prompt: 'Process this input'
}

// Phase 2: Real agent integration
agent_config: {
  agent_type: 'custom_reasoning_agent',
  model: 'your-custom-model',
  reasoning_steps: [...],
  tools: [...],
  memory_config: {...}
}
```

### ✅ **Projects System Integration**
- Workflows are **entities** in the graph
- Nodes are **entities** with relationships
- Knowledge bases **automatically accessible**
- Chat integration **built-in**

## Recommendation

**Yes, implement placeholder logic now!** This gives you:

1. **Working workflow system** immediately 
2. **ReactFlow UI** with familiar patterns
3. **Graph database benefits** (relationships, permissions, etc.)
4. **Clean upgrade path** to real agents later
5. **Projects integration** from day one

The placeholder approach lets you build the **flow and UX** while leaving **agent architecture details** for later when you have specific requirements.

---

**Next**: Create the placeholder workflow service layer?
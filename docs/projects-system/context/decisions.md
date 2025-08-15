# Architectural Decisions

## Decision Log
*Recording key decisions to maintain context across sessions*

### ADR-001: Graph-Based Architecture (2025-06-30)
**Status**: Decided  
**Context**: Need complex project relationships beyond simple hierarchy  
**Decision**: Use graph-based entity-relationship model with PostgreSQL  
**Reasoning**: 
- Supports complex interconnected relationships
- More flexible than simple parent-child trees
- Allows for workflows, dependencies, and arbitrary connections
- PostgreSQL has good graph query capabilities with proper design

### ADR-002: Separate Projects Schema (2025-06-30)
**Status**: Decided  
**Context**: Whether to extend chat schema or create new one  
**Decision**: Create new `projects` schema separate from `chats` schema  
**Reasoning**:
- Clean separation of concerns
- Won't clutter existing chat functionality
- Allows for complex project-specific features
- Easier to scale and maintain independently
- Better security boundary definition

### ADR-003: Entity-Relationship Model (2025-06-30)
**Status**: Decided  
**Context**: How to model diverse project components  
**Decision**: Everything is an entity with typed relationships  
**Reasoning**:
- Maximum flexibility for linking anything to anything
- Supports future expansion without schema changes
- Enables complex graph queries and traversal
- Consistent pattern across all project components

### ADR-004: Projects Reference Multiple Chats (2025-06-30)
**Status**: Decided  
**Context**: How projects and chats should relate  
**Decision**: Many-to-many relationship via entity graph  
**Reasoning**:
- Projects are containers/organizers, not just metadata
- Chats can belong to multiple projects (shared contexts)
- More flexible than simple ownership model
- Supports complex collaboration scenarios

## Rejected Alternatives

### Simple Hierarchy Model
**Why Rejected**: Too limiting for complex project relationships  
**When**: 2025-06-30  
**Context**: Initial proposal was simple parent-child tree structure

### Extending Chat Schema
**Why Rejected**: Would clutter existing clean chat architecture  
**When**: 2025-06-30  
**Context**: Considered adding project tables to chats schema

### Direct Project-Chat Ownership
**Why Rejected**: Too rigid, doesn't support shared contexts  
**When**: 2025-06-30  
**Context**: Simple foreign key relationship from chats to projects

## Implementation Principles

### 1. Graph-First Design
- All relationships modeled as graph edges
- Support for multiple relationship types
- Efficient graph traversal patterns

### 2. Entity Abstraction
- Consistent entity model across all components
- Metadata stored as JSONB for flexibility
- Type-safe TypeScript interfaces

### 3. Performance Optimization
- Proper indexing for graph queries
- Materialized views for complex aggregations
- Caching strategies for frequent traversals

### 4. Security by Design
- RLS policies for all entity access
- Relationship-aware permissions
- Audit trails for all graph modifications

### 5. Extensibility
- Easy to add new entity types
- Relationship types configurable
- Plugin architecture for custom behaviors

---

*Update this file with each major decision to maintain context*
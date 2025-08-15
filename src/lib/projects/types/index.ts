/**
 * Complete TypeScript types for the Projects System
 * Graph-based entity-relationship architecture with file storage
 */

// Core enums and constants
export type EntityType = 
  | 'project' 
  | 'chat' 
  | 'document' 
  | 'workflow' 
  | 'task' 
  | 'milestone' 
  | 'resource' 
  | 'note';

export type RelationshipType = 
  | 'contains'
  | 'references' 
  | 'depends_on'
  | 'relates_to'
  | 'follows'
  | 'blocks'
  | 'implements'
  | 'documents'
  | 'collaborates_with'
  | 'delegates_to'
  | 'triggers'
  | 'scheduled_with'
  | 'validates'
  | 'enables';

export type VisibilityType = 'private' | 'public' | 'team';
export type EntityStatus = 'active' | 'inactive' | 'archived' | 'deleted';
export type RelationshipStatus = 'active' | 'inactive' | 'pending' | 'completed';
export type AccessLevel = 'view' | 'edit' | 'admin';

export type KnowledgeType = 'document' | 'code' | 'image' | 'video' | 'audio' | 'data' | 'file';
export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type ActivityType = 
  | 'created' 
  | 'updated' 
  | 'archived' 
  | 'deleted'
  | 'connected'
  | 'disconnected'
  | 'uploaded'
  | 'downloaded'
  | 'shared'
  | 'member_added'
  | 'member_removed'
  | 'permission_changed';

// Core entity interface
export interface Entity {
  id: string;
  entity_type: EntityType;
  title: string;
  description: string | null;
  content: string | null;
  metadata: Record<string, any>;
  
  // State
  status: EntityStatus;
  visibility: VisibilityType;
  
  // Ownership
  created_by: string;
  owned_by: string;
  
  // File information (for document entities)
  file_path: string | null;
  file_size: number | null;
  mime_type: string | null;
  file_hash: string | null;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  last_accessed_at: string;
  deleted_at: string | null;
}

// Relationship interface
export interface Relationship {
  id: string;
  relationship_type: RelationshipType;
  from_entity_id: string;
  to_entity_id: string;
  
  // Relationship properties
  properties: Record<string, any>;
  weight: number;
  is_bidirectional: boolean;
  
  // State
  status: RelationshipStatus;
  
  // Ownership
  created_by: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}

// Entity and relationship type definitions
export interface EntityType {
  id: string;
  type_name: string;
  display_name: string;
  description: string | null;
  schema_definition: Record<string, any>;
  default_properties: Record<string, any>;
  allowed_relationships: string[];
  is_active: boolean;
  is_system_type: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface RelationshipType {
  id: string;
  type_name: string;
  display_name: string;
  description: string | null;
  is_bidirectional: boolean;
  allows_cycles: boolean;
  max_connections: number | null;
  from_entity_types: string[];
  to_entity_types: string[];
  is_active: boolean;
  is_system_type: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// Team access and permissions
export interface TeamAccess {
  id: string;
  entity_id: string;
  team_id: string;
  access_level: AccessLevel;
  permissions: Record<string, any>;
  is_active: boolean;
  granted_by: string;
  created_at: string;
  expires_at: string | null;
}

// User preferences and bookmarks
export interface UserPreferences {
  id: string;
  user_id: string;
  entity_id: string;
  is_starred: boolean;
  is_pinned: boolean;
  is_hidden: boolean;
  user_metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Activity logging
export interface Activity {
  id: string;
  entity_id: string | null;
  relationship_id: string | null;
  activity_type: ActivityType;
  action: string;
  old_data: Record<string, any>;
  new_data: Record<string, any>;
  metadata: Record<string, any>;
  user_id: string;
  session_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// File processing
export interface FileProcessing {
  id: string;
  entity_id: string;
  processing_type: string;
  status: ProcessingStatus;
  progress_percentage: number;
  error_message: string | null;
  result_data: Record<string, any>;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

// Extended interfaces with computed fields and relationships

export interface EntityWithRelationships extends Entity {
  // Computed relationship counts
  child_count: number;
  parent_count: number;
  reference_count: number;
  dependency_count: number;
  
  // Navigation helpers
  path: string[];
  depth: number;
  breadcrumb: Entity[];
  
  // User-specific state
  is_starred: boolean;
  is_pinned: boolean;
  is_hidden: boolean;
  
  // Loaded relationships (optional)
  children?: Entity[];
  parents?: Entity[];
  references?: Entity[];
  dependencies?: Entity[];
  outgoing_relationships?: Relationship[];
  incoming_relationships?: Relationship[];
  
  // File metadata (for document entities)
  file_metadata?: FileMetadata;
  processing_status?: FileProcessing[];
}

export interface FileMetadata {
  original_name: string;
  mime_type: string;
  size: number;
  dimensions?: { width: number; height: number };
  duration?: number; // For audio/video
  page_count?: number; // For PDFs
  extracted_text?: string;
  thumbnail_path?: string;
  hash: string;
  upload_date: string;
}

// Project-specific types
export interface Project extends EntityWithRelationships {
  entity_type: 'project';
  project_metadata: {
    color: string;
    icon: string;
    project_type: string;
    custom_instructions?: string;
    tags: string[];
    deadline?: string;
    budget?: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
    completion_percentage: number;
  };
}

export interface Chat extends EntityWithRelationships {
  entity_type: 'chat';
  chat_metadata: {
    chat_thread_id: string;
    chat_schema: string;
    chat_table: string;
    message_count: number;
    last_activity: string;
    participant_count: number;
    sync_title: boolean;
    original_title: string;
  };
}

export interface Document extends EntityWithRelationships {
  entity_type: 'document';
  document_metadata: {
    knowledge_type: KnowledgeType;
    version: string;
    is_indexed: boolean;
    embedding_status: ProcessingStatus;
    language?: string;
    word_count?: number;
  };
}

export interface Workflow extends EntityWithRelationships {
  entity_type: 'workflow';
  workflow_metadata: {
    workflow_type: string;
    stages: WorkflowStage[];
    current_stage: string;
    assignees: string[];
    automation_rules: Record<string, any>;
    completion_criteria: string[];
  };
}

export interface WorkflowStage {
  id: string;
  name: string;
  description: string;
  duration_days: number;
  prerequisites: string[];
  assignees: string[];
  automation: Record<string, any>;
}

export interface Task extends EntityWithRelationships {
  entity_type: 'task';
  task_metadata: {
    task_type: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    assignees: string[];
    due_date?: string;
    estimated_hours?: number;
    actual_hours?: number;
    completion_percentage: number;
    labels: string[];
    checklist: TaskChecklistItem[];
  };
}

export interface TaskChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
  completed_at?: string;
}

export interface Milestone extends EntityWithRelationships {
  entity_type: 'milestone';
  milestone_metadata: {
    milestone_type: string;
    target_date: string;
    completion_criteria: string[];
    success_metrics: Record<string, any>;
    stakeholders: string[];
    dependencies: string[];
  };
}

// Graph traversal and query interfaces
export interface GraphNode {
  entity: Entity;
  relationships: Relationship[];
  depth: number;
  path: string[];
  visited: boolean;
}

export interface GraphPath {
  nodes: GraphNode[];
  relationships: Relationship[];
  total_weight: number;
  path_length: number;
}

export interface GraphQuery {
  start_entity_id?: string;
  end_entity_id?: string;
  entity_types?: EntityType[];
  relationship_types?: RelationshipType[];
  max_depth?: number;
  include_metadata?: boolean;
  filters?: GraphFilters;
}

export interface GraphFilters {
  entity_status?: EntityStatus[];
  relationship_status?: RelationshipStatus[];
  visibility?: VisibilityType[];
  created_after?: string;
  created_before?: string;
  owned_by?: string[];
  has_files?: boolean;
  metadata_contains?: Record<string, any>;
}

// Search and filtering
export interface SearchFilters {
  query?: string;
  entity_types?: EntityType[];
  relationship_types?: RelationshipType[];
  status?: EntityStatus[];
  visibility?: VisibilityType[];
  owned_by?: string[];
  created_by?: string[];
  has_files?: boolean;
  file_types?: string[];
  tags?: string[];
  date_range?: {
    start: string;
    end: string;
    field: 'created_at' | 'updated_at' | 'last_accessed_at';
  };
  metadata_filters?: MetadataFilter[];
}

export interface MetadataFilter {
  key: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains' | 'exists';
  value: any;
}

export interface SortOptions {
  field: 'title' | 'created_at' | 'updated_at' | 'last_accessed_at' | 'entity_type' | 'status';
  direction: 'asc' | 'desc';
}

export interface PaginationOptions {
  page: number;
  page_size: number;
  offset?: number;
  limit?: number;
}

// API request and response types
export interface CreateEntityRequest {
  entity_type: EntityType;
  title: string;
  description?: string;
  content?: string;
  metadata?: Record<string, any>;
  visibility?: VisibilityType;
  parent_entity_id?: string; // Automatically creates 'contains' relationship
}

export interface UpdateEntityRequest {
  id: string;
  title?: string;
  description?: string;
  content?: string;
  metadata?: Record<string, any>;
  status?: EntityStatus;
  visibility?: VisibilityType;
}

export interface CreateRelationshipRequest {
  relationship_type: RelationshipType;
  from_entity_id: string;
  to_entity_id: string;
  properties?: Record<string, any>;
  weight?: number;
  is_bidirectional?: boolean;
}

export interface UpdateRelationshipRequest {
  id: string;
  properties?: Record<string, any>;
  weight?: number;
  status?: RelationshipStatus;
  expires_at?: string;
}

// API response types
export interface EntityListResponse {
  entities: EntityWithRelationships[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
  filters_applied: SearchFilters;
  sort_applied: SortOptions;
}

export interface EntityDetailsResponse extends EntityWithRelationships {
  breadcrumb: Entity[];
  permissions: {
    can_read: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_share: boolean;
    can_manage_permissions: boolean;
  };
  team_access: TeamAccess[];
  recent_activities: Activity[];
  related_entities: {
    children: Entity[];
    parents: Entity[];
    references: Entity[];
    dependencies: Entity[];
  };
}

export interface RelationshipListResponse {
  relationships: Relationship[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface GraphTraversalResponse {
  nodes: GraphNode[];
  paths: GraphPath[];
  total_nodes: number;
  max_depth_reached: number;
  query_metadata: {
    execution_time_ms: number;
    nodes_visited: number;
    edges_traversed: number;
  };
}

// Action result types (following existing pattern)
export interface ActionSuccessResult<T> {
  data: T;
  error?: never;
}

export interface ActionErrorResult {
  data?: never;
  error: string;
  details?: Record<string, any>;
}

export type ActionResult<T> = ActionSuccessResult<T> | ActionErrorResult;

// Specific action results
export type GetEntitiesResult = ActionResult<EntityListResponse>;
export type GetEntityResult = ActionResult<EntityDetailsResponse>;
export type CreateEntityResult = ActionResult<Entity>;
export type UpdateEntityResult = ActionResult<Entity>;
export type DeleteEntityResult = ActionResult<{ success: true }>;

export type GetRelationshipsResult = ActionResult<RelationshipListResponse>;
export type CreateRelationshipResult = ActionResult<Relationship>;
export type UpdateRelationshipResult = ActionResult<Relationship>;
export type DeleteRelationshipResult = ActionResult<{ success: true }>;

export type GraphTraversalResult = ActionResult<GraphTraversalResponse>;
export type GraphSearchResult = ActionResult<EntityListResponse>;

// File upload types
export interface FileUploadOptions {
  entity_id?: string; // If updating existing entity
  folder?: string;
  max_size?: number;
  allowed_types?: string[];
  generate_thumbnail?: boolean;
  extract_text?: boolean;
  auto_process?: boolean;
}

export interface FileUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
  speed?: number; // bytes per second
  eta?: number; // estimated time remaining in seconds
}

export interface FileUploadResult {
  entity: Document;
  file_path: string;
  public_url: string | null;
  metadata: FileMetadata;
  processing_jobs: FileProcessing[];
}

export type FileUploadActionResult = ActionResult<FileUploadResult>;
export type FileDeleteActionResult = ActionResult<{ success: true }>;
export type FileDownloadActionResult = ActionResult<{ signed_url: string; expires_at: string }>;

// UI state management types
export interface ProjectsUIState {
  // View state
  current_view: 'list' | 'tree' | 'graph' | 'kanban';
  selected_entities: string[];
  expanded_entities: Set<string>;
  
  // Filters and search
  search_query: string;
  active_filters: SearchFilters;
  sort_options: SortOptions;
  
  // Navigation
  current_entity: Entity | null;
  breadcrumb: Entity[];
  navigation_history: string[];
  
  // UI state
  loading: boolean;
  error: string | null;
  sidebar_open: boolean;
  
  // Bulk operations
  bulk_selection: Set<string>;
  bulk_operation: string | null;
}

// Template system
export interface EntityTemplate {
  id: string;
  name: string;
  description: string;
  entity_type: EntityType;
  template_data: {
    title_template: string;
    description_template: string;
    default_metadata: Record<string, any>;
    default_relationships: Array<{
      relationship_type: RelationshipType;
      target_type: EntityType;
      properties: Record<string, any>;
    }>;
  };
  is_public: boolean;
  usage_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectTemplate extends EntityTemplate {
  entity_type: 'project';
  project_structure: {
    default_subprojects: CreateEntityRequest[];
    default_workflows: CreateEntityRequest[];
    default_documents: CreateEntityRequest[];
  };
}

export type GetTemplatesResult = ActionResult<EntityTemplate[]>;
export type CreateFromTemplateResult = ActionResult<EntityWithRelationships>;

// Collaboration and sharing
export interface ShareLink {
  id: string;
  entity_id: string;
  share_type: 'public' | 'team' | 'custom';
  access_level: AccessLevel;
  expires_at: string | null;
  password_protected: boolean;
  view_count: number;
  max_views: number | null;
  created_by: string;
  created_at: string;
}

export interface Invitation {
  id: string;
  entity_id: string;
  invited_email: string;
  invited_by: string;
  access_level: AccessLevel;
  expires_at: string;
  accepted_at: string | null;
  message: string | null;
  created_at: string;
}

export type CreateShareLinkResult = ActionResult<ShareLink>;
export type SendInvitationResult = ActionResult<Invitation>;

// Notification and webhook types
export interface Notification {
  id: string;
  user_id: string;
  entity_id: string | null;
  relationship_id: string | null;
  notification_type: string;
  title: string;
  message: string;
  action_url: string | null;
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export interface WebhookEvent {
  id: string;
  event_type: string;
  entity_id: string | null;
  relationship_id: string | null;
  payload: Record<string, any>;
  webhook_url: string;
  attempt_count: number;
  last_attempt_at: string | null;
  next_attempt_at: string | null;
  success: boolean;
  response_status: number | null;
  response_body: string | null;
  created_at: string;
}

// Export all types for easy importing
export * from './entity-types';
export * from './relationship-types';
export * from './workflow-types';
export * from './file-types';
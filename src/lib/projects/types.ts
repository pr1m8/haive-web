/**
 * TypeScript types for the Projects system
 * Extends the existing chat system with Claude-style projects and subprojects
 */

import type { VisibilityType } from "@/lib/chat/db/types";

export type ProjectStatus = "active" | "archived" | "template";
export type ProjectType = "general" | "coding" | "research" | "design" | "writing" | "analysis";
export type KnowledgeType = "document" | "code" | "image" | "video" | "audio" | "data";
export type EmbeddingStatus = "pending" | "processing" | "completed" | "failed";
export type ActivityType = 
  | "created" 
  | "updated" 
  | "archived" 
  | "thread_added" 
  | "thread_removed"
  | "file_uploaded" 
  | "file_removed"
  | "member_added" 
  | "member_removed"
  | "bookmark_added"
  | "bookmark_removed";

export type EntityType = "project" | "thread" | "message" | "file" | "member";
export type AccessLevel = "view" | "edit" | "admin";

// Core Project interface
export interface Project {
  id: string;
  user_id: string;
  parent_project_id: string | null;
  
  // Basic info
  title: string;
  description: string | null;
  instructions: string | null; // Custom AI instructions
  
  // Settings
  visibility: VisibilityType;
  status: ProjectStatus;
  color: string;
  icon: string;
  
  // Metadata
  tags: string[];
  project_type: ProjectType;
  template_id: string | null;
  
  // Hierarchy (computed fields)
  path: string;
  depth: number;
  
  // UI state
  is_starred: boolean;
  is_pinned: boolean;
  
  // Activity tracking
  last_activity_at: string;
  thread_count: number;
  message_count: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// Project Knowledge Base item
export interface ProjectKnowledge {
  id: string;
  project_id: string;
  
  // Content
  title: string;
  content: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  file_url: string | null;
  
  // Metadata
  knowledge_type: KnowledgeType;
  mime_type: string | null;
  tags: string[];
  
  // Processing
  is_indexed: boolean;
  embedding_status: EmbeddingStatus;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// Project team access
export interface ProjectTeamAccess {
  id: string;
  project_id: string;
  team_id: string;
  access_level: AccessLevel;
  created_at: string;
}

// Project bookmarks/favorites
export interface ProjectBookmark {
  id: string;
  project_id: string;
  user_id: string;
  created_at: string;
}

// Project activity log
export interface ProjectActivity {
  id: string;
  project_id: string;
  user_id: string;
  
  // Activity details
  activity_type: ActivityType;
  entity_type: EntityType | null;
  entity_id: string | null;
  description: string | null;
  metadata: Record<string, any>;
  
  created_at: string;
}

// Extended interfaces with relationships
export interface ProjectWithStats extends Project {
  subproject_count: number;
  knowledge_item_count: number;
  bookmark_count: number;
  
  // Optional loaded relationships
  subprojects?: Project[];
  parent_project?: Project | null;
  knowledge_items?: ProjectKnowledge[];
  bookmarks?: ProjectBookmark[];
  team_access?: ProjectTeamAccess[];
  recent_activities?: ProjectActivity[];
}

// Project tree node for hierarchical display
export interface ProjectTreeNode {
  id: string;
  user_id: string;
  parent_project_id: string | null;
  title: string;
  description: string | null;
  visibility: VisibilityType;
  status: ProjectStatus;
  depth: number;
  path: string;
  title_path: string[];
  level: number;
  
  // UI helpers
  children?: ProjectTreeNode[];
  expanded?: boolean;
  loading?: boolean;
}

// Forms and creation interfaces
export interface CreateProjectInput {
  title: string;
  description?: string;
  instructions?: string;
  visibility?: VisibilityType;
  project_type?: ProjectType;
  color?: string;
  icon?: string;
  tags?: string[];
  parent_project_id?: string;
  template_id?: string;
}

export interface UpdateProjectInput extends Partial<CreateProjectInput> {
  id: string;
  status?: ProjectStatus;
  is_starred?: boolean;
  is_pinned?: boolean;
}

export interface CreateKnowledgeInput {
  project_id: string;
  title: string;
  content?: string;
  knowledge_type?: KnowledgeType;
  tags?: string[];
  
  // File upload fields
  file?: File;
  file_name?: string;
  file_type?: string;
  mime_type?: string;
}

export interface UpdateKnowledgeInput extends Partial<CreateKnowledgeInput> {
  id: string;
}

// Search and filtering
export interface ProjectFilters {
  search?: string;
  status?: ProjectStatus[];
  project_type?: ProjectType[];
  visibility?: VisibilityType[];
  tags?: string[];
  user_id?: string;
  parent_project_id?: string | null;
  has_subprojects?: boolean;
  created_after?: string;
  created_before?: string;
  updated_after?: string;
  updated_before?: string;
}

export interface ProjectSortOptions {
  field: 'title' | 'created_at' | 'updated_at' | 'last_activity_at' | 'thread_count' | 'message_count';
  direction: 'asc' | 'desc';
}

// API responses
export interface ProjectListResponse {
  projects: ProjectWithStats[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface ProjectDetailsResponse extends ProjectWithStats {
  breadcrumb: Project[];
  can_edit: boolean;
  can_delete: boolean;
  can_share: boolean;
}

// Action result types (following existing pattern)
export interface ActionSuccessResult<T> {
  data: T;
  error?: never;
}

export interface ActionErrorResult {
  data?: never;
  error: string;
}

export type ActionResult<T> = ActionSuccessResult<T> | ActionErrorResult;

// Project action results
export type GetProjectsActionResult = ActionResult<ProjectListResponse>;
export type GetProjectActionResult = ActionResult<ProjectDetailsResponse>;
export type CreateProjectActionResult = ActionResult<Project>;
export type UpdateProjectActionResult = ActionResult<Project>;
export type DeleteProjectActionResult = ActionResult<{ success: true }>;
export type ArchiveProjectActionResult = ActionResult<Project>;
export type StarProjectActionResult = ActionResult<{ is_starred: boolean }>;

// Knowledge action results
export type GetKnowledgeActionResult = ActionResult<ProjectKnowledge[]>;
export type CreateKnowledgeActionResult = ActionResult<ProjectKnowledge>;
export type UpdateKnowledgeActionResult = ActionResult<ProjectKnowledge>;
export type DeleteKnowledgeActionResult = ActionResult<{ success: true }>;

// Tree and hierarchy results
export type GetProjectTreeActionResult = ActionResult<ProjectTreeNode[]>;
export type MoveProjectActionResult = ActionResult<Project>;

// Activity results
export type GetProjectActivitiesActionResult = ActionResult<ProjectActivity[]>;
export type LogProjectActivityActionResult = ActionResult<ProjectActivity>;

// Template system
export interface ProjectTemplate {
  id: string;
  title: string;
  description: string;
  instructions: string;
  project_type: ProjectType;
  color: string;
  icon: string;
  tags: string[];
  
  // Template-specific fields
  is_public: boolean;
  usage_count: number;
  created_by: string;
  created_at: string;
  
  // Pre-defined knowledge items for template
  default_knowledge?: Omit<CreateKnowledgeInput, 'project_id'>[];
  
  // Pre-defined subproject structure
  default_subprojects?: Omit<CreateProjectInput, 'parent_project_id'>[];
}

export type GetTemplatesActionResult = ActionResult<ProjectTemplate[]>;
export type CreateFromTemplateActionResult = ActionResult<Project>;

// UI State management
export interface ProjectsUIState {
  selectedProject: Project | null;
  expandedProjects: Set<string>;
  view: 'list' | 'tree' | 'cards';
  filters: ProjectFilters;
  sort: ProjectSortOptions;
  searchQuery: string;
  loading: boolean;
  error: string | null;
}

// Breadcrumb navigation
export interface BreadcrumbItem {
  id: string;
  title: string;
  href: string;
  is_current: boolean;
}

// Project sharing and collaboration
export interface ProjectInvite {
  id: string;
  project_id: string;
  invited_by: string;
  invited_email: string;
  access_level: AccessLevel;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

export interface ProjectMember {
  user_id: string;
  user_name: string;
  user_email: string;
  user_avatar?: string;
  access_level: AccessLevel;
  joined_at: string;
}

export type InviteToProjectActionResult = ActionResult<ProjectInvite>;
export type GetProjectMembersActionResult = ActionResult<ProjectMember[]>;
export type UpdateMemberAccessActionResult = ActionResult<ProjectMember>;
export type RemoveMemberActionResult = ActionResult<{ success: true }>;
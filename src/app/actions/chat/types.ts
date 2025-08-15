import type { Message } from "ai";
import type { VisibilityType } from "@/lib/chat/db/types";

// Base types for database entities
export interface ChatThread {
  id: string;
  user_id: string;
  title: string;
  model_id: string;
  visibility: VisibilityType;
  created_at: string;
  updated_at: string;
  last_message_at: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface ChatDocument {
  id: string;
  thread_id: string;
  title: string;
  content: string | null;
  kind: "text" | "code";
  created_at: string;
  updated_at: string;
}

export interface ChatSuggestion {
  id: string;
  document_id: string;
  content: string;
  position: number;
  created_at: string;
}

export interface ChatVote {
  id: string;
  message_id: string;
  user_id: string;
  value: "up" | "down";
  created_at: string;
}

export interface ChatTeamAccess {
  id: string;
  thread_id: string;
  team_id: string;
  created_at: string;
}

// Base action result types
export interface ActionSuccessResult<T> {
  data: T;
  error?: never;
}

export interface ActionErrorResult {
  data?: never;
  error: string;
}

export type ActionResult<T> = ActionSuccessResult<T> | ActionErrorResult;

// Thread actions
export type GetThreadsActionResult = ActionResult<ChatThread[]>;
export type GetThreadActionResult = ActionResult<ChatThread>;
export type CreateThreadActionResult = ActionResult<ChatThread>;
export type UpdateThreadActionResult = ActionResult<ChatThread>;
export type DeleteThreadActionResult = ActionResult<{ success: true }>;

// Message actions
export type GetMessagesActionResult = ActionResult<ChatMessage[]>;
export type AddMessageActionResult = ActionResult<ChatMessage>;
export type DeleteMessageActionResult = ActionResult<{ success: true }>;
export type VoteOnMessageActionResult = ActionResult<{
  action: "added" | "updated" | "removed";
  threadId: string;
}>;
export type GetMessageVotesActionResult = ActionResult<{
  votes: ChatVote[];
  summary: {
    upVotes: number;
    downVotes: number;
    total: number;
    userVote: "up" | "down" | null;
  };
}>;
export type SaveMessagesActionResult = ActionResult<{ success: true }>;

// Document actions
export type GetDocumentsActionResult = ActionResult<ChatDocument[]>;
export type GetDocumentActionResult = ActionResult<ChatDocument>;
export type CreateDocumentActionResult = ActionResult<ChatDocument>;
export type UpdateDocumentActionResult = ActionResult<ChatDocument>;
export type DeleteDocumentActionResult = ActionResult<{ success: true }>;
export type GetDocumentSuggestionsActionResult = ActionResult<ChatSuggestion[]>;
export type ApplySuggestionActionResult = ActionResult<ChatDocument>;

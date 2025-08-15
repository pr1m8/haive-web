/**
 * Database types for the chat functionality
 */

export type VisibilityType = "private" | "public" | "team";

export interface Document {
  id: string;
  chatId: string;
  title: string;
  content: string | null;
  kind: "text" | "code";
  createdAt: Date;
  updatedAt: Date;
}

export interface Suggestion {
  id: string;
  documentId: string;
  content: string;
  position: number;
  createdAt: Date;
}

export interface Vote {
  id: string;
  messageId: string;
  userId: string;
  value: "up" | "down";
  createdAt: Date;
}

export interface ChatHistory {
  id: string;
  userId: string;
  title: string;
  model: string;
  visibility: VisibilityType;
  createdAt: Date;
  updatedAt: Date;
  lastMessageAt: Date;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: Date;
}

export interface ChatAttachment {
  id: string;
  messageId: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Team {
  id: string;
  name: string;
  ownerId: string;
  createdAt: Date;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: "owner" | "admin" | "member";
  joinedAt: Date;
}

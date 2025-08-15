"use client";

import type { Message } from "ai";
import type { VisibilityType } from "../db/types";
import {
  createThread,
  deleteThread,
  updateThread,
  getThreads,
  getThread,
  addMessage,
  deleteMessage,
  getMessages,
  voteOnMessage,
  getMessageVotes,
  saveMessages,
  createDocument,
  getDocument,
  getDocuments,
  updateDocument,
  deleteDocument,
  getDocumentSuggestions,
  applySuggestion,
} from "@/app/actions/chat";

/**
 * Client-side service for interacting with chat data.
 * This version uses server actions instead of direct Supabase calls
 * to ensure proper access control and security.
 */
export class SupabaseChatClientService {
  // Thread operations
  async getThreads() {
    const result = await getThreads();
    return result.data || [];
  }

  async getThread(threadId: string) {
    const result = await getThread(threadId);
    return result.data || null;
  }

  async createThread(
    title: string = "New Chat",
    modelId: string,
    visibility: VisibilityType = "private",
  ) {
    const result = await createThread({
      title,
      modelId,
      visibility,
    });
    return result.data || null;
  }

  async updateThreadTitle(threadId: string, title: string) {
    const result = await updateThread(threadId, { title });
    return !result.error;
  }

  async updateThreadVisibility(threadId: string, visibility: VisibilityType) {
    const result = await updateThread(threadId, { visibility });
    return !result.error;
  }

  async deleteThread(threadId: string) {
    const result = await deleteThread(threadId);
    return !result.error;
  }

  // Message operations
  async getMessages(threadId: string) {
    const result = await getMessages(threadId);
    return result.data || [];
  }

  async addMessage(
    threadId: string,
    role: "user" | "assistant" | "system",
    content: string,
  ) {
    const result = await addMessage(threadId, role, content);
    return result.data || null;
  }

  async deleteMessage(messageId: string) {
    const result = await deleteMessage(messageId);
    return !result.error;
  }

  // Convert database messages to AI SDK format
  convertToAIMessages(messages: any[]): Message[] {
    return messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
    }));
  }

  // Save AI SDK messages to database
  async saveAIMessages(threadId: string, messages: Message[]) {
    const result = await saveMessages(threadId, messages);
    return !result.error;
  }

  // Vote operations
  async voteOnMessage(messageId: string, value: "up" | "down") {
    const result = await voteOnMessage(messageId, value);
    return result.data || null;
  }

  async getMessageVotes(messageId: string) {
    const result = await getMessageVotes(messageId);
    return (
      result.data || {
        votes: [],
        summary: { upVotes: 0, downVotes: 0, total: 0, userVote: null },
      }
    );
  }

  // Document operations
  async getDocuments(threadId: string) {
    const result = await getDocuments(threadId);
    return result.data || [];
  }

  async createDocument(
    threadId: string,
    title: string,
    content: string | null,
    kind: "text" | "code",
  ) {
    const result = await createDocument(threadId, title, content, kind);
    return result.data || null;
  }

  async getDocument(documentId: string) {
    const result = await getDocument(documentId);
    return result.data || null;
  }

  async updateDocument(
    documentId: string,
    updates: {
      title?: string;
      content?: string;
    },
  ) {
    const result = await updateDocument(documentId, updates);
    return !result.error;
  }

  async deleteDocument(documentId: string) {
    const result = await deleteDocument(documentId);
    return !result.error;
  }

  // Suggestion operations
  async getDocumentSuggestions(documentId: string) {
    const result = await getDocumentSuggestions(documentId);
    return result.data || [];
  }

  async applySuggestion(documentId: string, suggestionId: string) {
    const result = await applySuggestion(documentId, suggestionId);
    return result.data || null;
  }
}

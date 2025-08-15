"use client";

import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Message } from "ai";
import type { VisibilityType } from "../db/types";
import { generateId } from "../utils";

export interface ChatMessage {
  id: string;
  thread_id: string;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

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

export interface ChatAttachment {
  id: string;
  message_id: string;
  file_name: string;
  file_type: string;
  file_url: string;
  created_at: string;
}

export interface ChatVote {
  id: string;
  message_id: string;
  user_id: string;
  value: "up" | "down";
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

export class SupabaseChatService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient();
  }

  // Thread operations
  async getThreads(): Promise<ChatThread[]> {
    const { data, error } = await this.supabase
      .from("chat_threads")
      .select("*")
      .order("last_message_at", { ascending: false });

    if (error) {
      console.error("Error fetching threads:", error);
      return [];
    }

    return data || [];
  }

  async getThread(threadId: string): Promise<ChatThread | null> {
    const { data, error } = await this.supabase
      .from("chat_threads")
      .select("*")
      .eq("id", threadId)
      .single();

    if (error) {
      console.error(`Error fetching thread ${threadId}:`, error);
      return null;
    }

    return data;
  }

  async createThread(
    userId: string,
    title: string = "New Chat",
    modelId: string,
    visibility: VisibilityType = "private",
  ): Promise<ChatThread | null> {
    const { data, error } = await this.supabase
      .from("chat_threads")
      .insert({
        user_id: userId,
        title,
        model_id: modelId,
        visibility,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating thread:", error);
      return null;
    }

    return data;
  }

  async updateThreadTitle(threadId: string, title: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("chat_threads")
      .update({ title })
      .eq("id", threadId);

    if (error) {
      console.error(`Error updating thread ${threadId}:`, error);
      return false;
    }

    return true;
  }

  async deleteThread(threadId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("chat_threads")
      .delete()
      .eq("id", threadId);

    if (error) {
      console.error(`Error deleting thread ${threadId}:`, error);
      return false;
    }

    return true;
  }

  // Message operations
  async getMessages(threadId: string): Promise<ChatMessage[]> {
    const { data, error } = await this.supabase
      .from("chat_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(`Error fetching messages for thread ${threadId}:`, error);
      return [];
    }

    return data || [];
  }

  async addMessage(
    threadId: string,
    userId: string,
    role: "user" | "assistant" | "system",
    content: string,
  ): Promise<ChatMessage | null> {
    const { data, error } = await this.supabase
      .from("chat_messages")
      .insert({
        thread_id: threadId,
        user_id: userId,
        role,
        content,
      })
      .select()
      .single();

    if (error) {
      console.error(`Error adding message to thread ${threadId}:`, error);
      return null;
    }

    return data;
  }

  async deleteMessage(messageId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("chat_messages")
      .delete()
      .eq("id", messageId);

    if (error) {
      console.error(`Error deleting message ${messageId}:`, error);
      return false;
    }

    return true;
  }

  // Convert database messages to AI SDK format
  convertToAIMessages(messages: ChatMessage[]): Message[] {
    return messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
    }));
  }

  // Convert AI SDK messages to database format
  async saveAIMessages(
    threadId: string,
    userId: string,
    messages: Message[],
  ): Promise<boolean> {
    const messagesToInsert = messages.map((message) => ({
      thread_id: threadId,
      user_id: userId,
      role: message.role,
      content: message.content,
      id: message.id || generateId(),
    }));

    const { error } = await this.supabase
      .from("chat_messages")
      .insert(messagesToInsert);

    if (error) {
      console.error("Error saving AI messages:", error);
      return false;
    }

    return true;
  }

  // Document operations
  async getDocuments(threadId: string): Promise<ChatDocument[]> {
    const { data, error } = await this.supabase
      .from("chat_documents")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(`Error fetching documents for thread ${threadId}:`, error);
      return [];
    }

    return data || [];
  }

  async createDocument(
    threadId: string,
    title: string,
    content: string | null,
    kind: "text" | "code",
  ): Promise<ChatDocument | null> {
    const { data, error } = await this.supabase
      .from("chat_documents")
      .insert({
        thread_id: threadId,
        title,
        content,
        kind,
      })
      .select()
      .single();

    if (error) {
      console.error(`Error creating document for thread ${threadId}:`, error);
      return null;
    }

    return data;
  }

  async updateDocument(documentId: string, content: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("chat_documents")
      .update({ content })
      .eq("id", documentId);

    if (error) {
      console.error(`Error updating document ${documentId}:`, error);
      return false;
    }

    return true;
  }

  // Vote operations
  async getVotes(messageId: string): Promise<ChatVote[]> {
    const { data, error } = await this.supabase
      .from("chat_votes")
      .select("*")
      .eq("message_id", messageId);

    if (error) {
      console.error(`Error fetching votes for message ${messageId}:`, error);
      return [];
    }

    return data || [];
  }

  async addVote(
    messageId: string,
    userId: string,
    value: "up" | "down",
  ): Promise<ChatVote | null> {
    // First check if a vote already exists
    const { data: existingVote } = await this.supabase
      .from("chat_votes")
      .select("*")
      .eq("message_id", messageId)
      .eq("user_id", userId)
      .single();

    if (existingVote) {
      // Update existing vote if value is different
      if (existingVote.value !== value) {
        const { data, error } = await this.supabase
          .from("chat_votes")
          .update({ value })
          .eq("id", existingVote.id)
          .select()
          .single();

        if (error) {
          console.error(`Error updating vote for message ${messageId}:`, error);
          return null;
        }

        return data;
      }

      return existingVote;
    }

    // Create new vote
    const { data, error } = await this.supabase
      .from("chat_votes")
      .insert({
        message_id: messageId,
        user_id: userId,
        value,
      })
      .select()
      .single();

    if (error) {
      console.error(`Error adding vote to message ${messageId}:`, error);
      return null;
    }

    return data;
  }

  async removeVote(voteId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("chat_votes")
      .delete()
      .eq("id", voteId);

    if (error) {
      console.error(`Error removing vote ${voteId}:`, error);
      return false;
    }

    return true;
  }
}

"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import type { Message } from "ai";

/**
 * Get all messages for a specific thread
 */
export async function getMessages(threadId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get all messages for the thread
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(`Error fetching messages for thread ${threadId}:`, error);
      return { error: "Failed to fetch messages" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getMessages:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Add a new message to a thread
 */
export async function addMessage(
  threadId: string,
  role: "user" | "assistant" | "system",
  content: string,
) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Create a unique ID for the message
    const messageId = randomUUID();

    // Add the message
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        id: messageId,
        thread_id: threadId,
        user_id: user.id,
        role,
        content,
      })
      .select()
      .single();

    if (error) {
      console.error(`Error adding message to thread ${threadId}:`, error);
      return { error: "Failed to add message" };
    }

    // Revalidate the chat path
    revalidatePath(`/chat/${threadId}`);

    return { data };
  } catch (error) {
    console.error("Unexpected error in addMessage:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Delete a message
 */
export async function deleteMessage(messageId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get the thread ID for revalidation
    const { data: message } = await supabase
      .from("chat_messages")
      .select("thread_id")
      .eq("id", messageId)
      .single();

    // Delete the message
    const { error } = await supabase
      .from("chat_messages")
      .delete()
      .eq("id", messageId);

    if (error) {
      console.error(`Error deleting message ${messageId}:`, error);
      return { error: "Failed to delete message" };
    }

    // Revalidate the chat path if we have the thread_id
    if (message && message.thread_id) {
      revalidatePath(`/chat/${message.thread_id}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error in deleteMessage:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Vote on a message
 */
export async function voteOnMessage(messageId: string, value: "up" | "down") {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Check if a vote already exists
    const { data: existingVote } = await supabase
      .from("chat_votes")
      .select("id, value, thread_id")
      .eq("message_id", messageId)
      .eq("user_id", user.id)
      .single();

    let result;

    if (existingVote) {
      // If the vote is the same, remove it (toggle off)
      if (existingVote.value === value) {
        const { error } = await supabase
          .from("chat_votes")
          .delete()
          .eq("id", existingVote.id);

        if (error) {
          console.error(`Error removing vote ${existingVote.id}:`, error);
          return { error: "Failed to remove vote" };
        }

        result = { action: "removed", threadId: existingVote.thread_id };
      }
      // Otherwise, update the vote
      else {
        const { data, error } = await supabase
          .from("chat_votes")
          .update({ value })
          .eq("id", existingVote.id)
          .select("thread_id")
          .single();

        if (error) {
          console.error(`Error updating vote ${existingVote.id}:`, error);
          return { error: "Failed to update vote" };
        }

        result = { action: "updated", threadId: data.thread_id };
      }
    }
    // Create a new vote
    else {
      // First get the thread ID
      const { data: message } = await supabase
        .from("chat_messages")
        .select("thread_id")
        .eq("id", messageId)
        .single();

      if (!message) {
        return { error: "Message not found" };
      }

      // Create the vote
      const { error } = await supabase.from("chat_votes").insert({
        message_id: messageId,
        user_id: user.id,
        value,
      });

      if (error) {
        console.error(`Error adding vote to message ${messageId}:`, error);
        return { error: "Failed to add vote" };
      }

      result = { action: "added", threadId: message.thread_id };
    }

    // Revalidate the chat path
    if (result && result.threadId) {
      revalidatePath(`/chat/${result.threadId}`);
    }

    return { data: result };
  } catch (error) {
    console.error("Unexpected error in voteOnMessage:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Get all votes for a message
 */
export async function getMessageVotes(messageId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get all votes for the message
    const { data, error } = await supabase
      .from("chat_votes")
      .select("*")
      .eq("message_id", messageId);

    if (error) {
      console.error(`Error fetching votes for message ${messageId}:`, error);
      return { error: "Failed to fetch votes" };
    }

    // Calculate totals
    const upVotes = data.filter((vote) => vote.value === "up").length;
    const downVotes = data.filter((vote) => vote.value === "down").length;

    // Find the user's vote
    const userVote = data.find((vote) => vote.user_id === user.id);

    return {
      data: {
        votes: data,
        summary: {
          upVotes,
          downVotes,
          total: upVotes - downVotes,
          userVote: userVote ? userVote.value : null,
        },
      },
    };
  } catch (error) {
    console.error("Unexpected error in getMessageVotes:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Save multiple messages at once (for initial load or bulk operations)
 */
export async function saveMessages(threadId: string, messages: Message[]) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Format messages for insertion
    const messagesToInsert = messages.map((message) => ({
      id: message.id || randomUUID(),
      thread_id: threadId,
      user_id: user.id,
      role: message.role,
      content: message.content,
    }));

    // Insert all messages
    const { error } = await supabase
      .from("chat_messages")
      .insert(messagesToInsert);

    if (error) {
      console.error(`Error saving messages to thread ${threadId}:`, error);
      return { error: "Failed to save messages" };
    }

    // Revalidate the chat path
    revalidatePath(`/chat/${threadId}`);

    return { success: true };
  } catch (error) {
    console.error("Unexpected error in saveMessages:", error);
    return { error: "An unexpected error occurred" };
  }
}

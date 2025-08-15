"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import type { ChatThread, ChatMessage } from "@/types/database";

export async function createNewThread() {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Generate a new thread ID
  const threadId = crypto.randomUUID();

  try {
    // Create a thread record using raw SQL for better type safety
    const { error } = await supabase.rpc('create_chat_thread', {
      thread_id: threadId,
      user_id: user.id,
      title: "New Chat",
      model_id: "gpt-4o",
      visibility: "private",
    }).single();

    // Fallback: if RPC doesn't exist, use direct insert with type assertion
    if (error?.message?.includes('function') || error?.code === '42883') {
      const { error: insertError } = await (supabase as any)
        .from("chat_threads")
        .insert({
          id: threadId,
          user_id: user.id,
          title: "New Chat",
          model_id: "gpt-4o",
          visibility: "private",
        });
      
      if (insertError && !insertError.message.includes("does not exist")) {
        console.error("Error creating thread:", insertError);
      }
    }

    // If table doesn't exist, just continue with the UUID
    if (error && !error.message.includes("does not exist")) {
      console.error("Error creating thread:", error);
    }
  } catch (error) {
    console.log("Chat threads table not available, using UUID only");
  }

  return { threadId };
}

export async function saveMessage(threadId: string, message: any) {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  try {
    const { error } = await (supabase as any).from("chat_messages").insert({
      id: crypto.randomUUID(),
      thread_id: threadId,
      user_id: user.id,
      role: message.role,
      content: message.content,
      metadata: message.metadata || {},
    });

    if (error && !error.message.includes("does not exist")) {
      console.error("Error saving message:", error);
    }
  } catch (error) {
    console.log("Chat messages table not available");
  }
}
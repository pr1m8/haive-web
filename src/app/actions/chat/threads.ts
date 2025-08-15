"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import { VisibilityType } from "@/lib/chat/db/types";

/**
 * Get all chat threads for the current user
 * This includes:
 * - Private threads owned by the user
 * - Public threads
 * - Team threads the user has access to
 */
export async function getThreads() {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get all threads the user has access to
    const { data, error } = await supabase
      .from("chat_threads") // Uses the public view
      .select("*")
      .order("last_message_at", { ascending: false });

    if (error) {
      console.error("Error fetching threads:", error);
      return { error: "Failed to fetch threads" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getThreads:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Get a specific chat thread by ID
 * Checks if the user has proper access
 */
export async function getThread(threadId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get the thread (RLS will ensure proper access)
    const { data, error } = await supabase
      .from("chat_threads")
      .select("*")
      .eq("id", threadId)
      .single();

    if (error) {
      console.error(`Error fetching thread ${threadId}:`, error);
      return { error: "Thread not found or access denied" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getThread:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Create a new chat thread
 */
export async function createThread(
  formData:
    | FormData
    | {
        title?: string;
        modelId: string;
        visibility?: VisibilityType;
      },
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

    // Extract form data
    let title: string;
    let modelId: string;
    let visibility: VisibilityType = "private"; // Default to private

    if (formData instanceof FormData) {
      title = (formData.get("title") as string) || "New Chat";
      modelId = formData.get("modelId") as string;
      const visibilityValue = formData.get("visibility") as string;
      if (visibilityValue === "public" || visibilityValue === "team") {
        visibility = visibilityValue;
      }
    } else {
      title = formData.title || "New Chat";
      modelId = formData.modelId;
      if (formData.visibility) {
        visibility = formData.visibility;
      }
    }

    // Validate required fields
    if (!modelId) {
      return { error: "Model ID is required" };
    }

    // Create the thread
    const { data, error } = await supabase
      .from("chat_threads")
      .insert({
        user_id: user.id,
        title,
        model_id: modelId,
        visibility,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating thread:", error);
      return { error: "Failed to create thread" };
    }

    // Revalidate the chat path
    revalidatePath("/chat");

    return { data };
  } catch (error) {
    console.error("Unexpected error in createThread:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Update an existing chat thread
 */
export async function updateThread(
  threadId: string,
  formData:
    | FormData
    | {
        title?: string;
        visibility?: VisibilityType;
      },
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

    // Extract form data
    let updates: {
      title?: string;
      visibility?: VisibilityType;
    } = {};

    if (formData instanceof FormData) {
      const title = formData.get("title") as string;
      if (title) updates.title = title;

      const visibility = formData.get("visibility") as VisibilityType;
      if (visibility) updates.visibility = visibility;
    } else {
      if (formData.title) updates.title = formData.title;
      if (formData.visibility) updates.visibility = formData.visibility;
    }

    // Only proceed if there are actual updates
    if (Object.keys(updates).length === 0) {
      return { error: "No updates provided" };
    }

    // Update the thread
    const { data, error } = await supabase
      .from("chat_threads")
      .update(updates)
      .eq("id", threadId)
      .select()
      .single();

    if (error) {
      console.error(`Error updating thread ${threadId}:`, error);
      return { error: "Failed to update thread" };
    }

    // Revalidate the chat paths
    revalidatePath("/chat");
    revalidatePath(`/chat/${threadId}`);

    return { data };
  } catch (error) {
    console.error("Unexpected error in updateThread:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Delete a chat thread
 */
export async function deleteThread(threadId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Delete the thread
    const { error } = await supabase
      .from("chat_threads")
      .delete()
      .eq("id", threadId);

    if (error) {
      console.error(`Error deleting thread ${threadId}:`, error);
      return { error: "Failed to delete thread" };
    }

    // Revalidate the chat path
    revalidatePath("/chat");

    // Redirect to the main chat page
    redirect("/chat");
  } catch (error) {
    console.error("Unexpected error in deleteThread:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Create a form action to create a new thread and redirect to it
 */
export async function createThreadAction(formData: FormData) {
  const result = await createThread(formData);

  if (result.error) {
    return { error: result.error };
  }

  // Redirect to the new thread
  if (result.data) {
    redirect(`/chat/${result.data.id}`);
  }

  return { error: "Failed to create thread" };
}

/**
 * Create a form action to delete a thread and redirect
 */
export async function deleteThreadAction(formData: FormData) {
  const threadId = formData.get("threadId") as string;
  if (!threadId) {
    return { error: "Thread ID is required" };
  }

  return await deleteThread(threadId);
}

/**
 * Share thread with a team
 */
export async function shareThreadWithTeam(threadId: string, teamId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // First check if user owns the thread or is a team admin
    const { data: thread } = await supabase
      .from("chat_threads")
      .select("user_id, visibility")
      .eq("id", threadId)
      .single();

    if (!thread) {
      return { error: "Thread not found" };
    }

    // Check if user is thread owner
    const isThreadOwner = thread.user_id === user.id;

    // If not thread owner, check if user is team admin
    let isTeamAdmin = false;
    if (!isThreadOwner) {
      const { data: teamMember } = await supabase
        .from("team_members")
        .select("role")
        .eq("team_id", teamId)
        .eq("user_id", user.id)
        .single();

      isTeamAdmin =
        teamMember &&
        (teamMember.role === "owner" || teamMember.role === "admin");
    }

    if (!isThreadOwner && !isTeamAdmin) {
      return { error: "You do not have permission to share this thread" };
    }

    // Update thread to team visibility if it's not already
    if (thread.visibility !== "team") {
      await supabase
        .from("chat_threads")
        .update({ visibility: "team" })
        .eq("id", threadId);
    }

    // Add team access record
    const { error } = await supabase
      .from("chat_team_access")
      .insert({
        thread_id: threadId,
        team_id: teamId,
      })
      .select();

    if (error) {
      // Check if it's a unique constraint violation (already shared)
      if (error.code === "23505") {
        return { data: { message: "Thread already shared with this team" } };
      }

      console.error(
        `Error sharing thread ${threadId} with team ${teamId}:`,
        error,
      );
      return { error: "Failed to share thread with team" };
    }

    // Revalidate paths
    revalidatePath("/chat");
    revalidatePath(`/chat/${threadId}`);

    return { data: { message: "Thread shared with team successfully" } };
  } catch (error) {
    console.error("Unexpected error in shareThreadWithTeam:", error);
    return { error: "An unexpected error occurred" };
  }
}

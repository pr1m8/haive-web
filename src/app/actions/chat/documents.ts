"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Get all documents for a specific thread
 */
export async function getDocuments(threadId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get all documents for the thread
    const { data, error } = await supabase
      .from("chat_documents")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(`Error fetching documents for thread ${threadId}:`, error);
      return { error: "Failed to fetch documents" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getDocuments:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Get a specific document by ID
 */
export async function getDocument(documentId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get the document
    const { data, error } = await supabase
      .from("chat_documents")
      .select("*")
      .eq("id", documentId)
      .single();

    if (error) {
      console.error(`Error fetching document ${documentId}:`, error);
      return { error: "Failed to fetch document" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getDocument:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Create a new document
 */
export async function createDocument(
  threadId: string,
  title: string,
  content: string | null,
  kind: "text" | "code",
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

    // Create the document
    const { data, error } = await supabase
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
      return { error: "Failed to create document" };
    }

    // Revalidate the chat paths
    revalidatePath(`/chat/${threadId}`);

    return { data };
  } catch (error) {
    console.error("Unexpected error in createDocument:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Update an existing document
 */
export async function updateDocument(
  documentId: string,
  updates: {
    title?: string;
    content?: string;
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

    // Get thread_id for revalidation
    const { data: document } = await supabase
      .from("chat_documents")
      .select("thread_id")
      .eq("id", documentId)
      .single();

    if (!document) {
      return { error: "Document not found" };
    }

    // Update the document
    const { data, error } = await supabase
      .from("chat_documents")
      .update(updates)
      .eq("id", documentId)
      .select()
      .single();

    if (error) {
      console.error(`Error updating document ${documentId}:`, error);
      return { error: "Failed to update document" };
    }

    // Revalidate the chat paths
    revalidatePath(`/chat/${document.thread_id}`);

    return { data };
  } catch (error) {
    console.error("Unexpected error in updateDocument:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Delete a document
 */
export async function deleteDocument(documentId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get thread_id for revalidation
    const { data: document } = await supabase
      .from("chat_documents")
      .select("thread_id")
      .eq("id", documentId)
      .single();

    if (!document) {
      return { error: "Document not found" };
    }

    // Delete the document
    const { error } = await supabase
      .from("chat_documents")
      .delete()
      .eq("id", documentId);

    if (error) {
      console.error(`Error deleting document ${documentId}:`, error);
      return { error: "Failed to delete document" };
    }

    // Revalidate the chat paths
    revalidatePath(`/chat/${document.thread_id}`);

    return { success: true };
  } catch (error) {
    console.error("Unexpected error in deleteDocument:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Get suggestions for a document
 */
export async function getDocumentSuggestions(documentId: string) {
  try {
    const supabase = await createClient();

    // First verify the user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Authentication required" };
    }

    // Get suggestions for the document
    const { data, error } = await supabase
      .from("chat_suggestions")
      .select("*")
      .eq("document_id", documentId)
      .order("position", { ascending: true });

    if (error) {
      console.error(
        `Error fetching suggestions for document ${documentId}:`,
        error,
      );
      return { error: "Failed to fetch suggestions" };
    }

    return { data };
  } catch (error) {
    console.error("Unexpected error in getDocumentSuggestions:", error);
    return { error: "An unexpected error occurred" };
  }
}

/**
 * Apply a suggestion to a document
 */
export async function applySuggestion(
  documentId: string,
  suggestionId: string,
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

    // Get the suggestion
    const { data: suggestion } = await supabase
      .from("chat_suggestions")
      .select("content, document_id")
      .eq("id", suggestionId)
      .single();

    if (!suggestion) {
      return { error: "Suggestion not found" };
    }

    // Verify document ID matches
    if (suggestion.document_id !== documentId) {
      return { error: "Suggestion does not belong to this document" };
    }

    // Get the document
    const { data: document } = await supabase
      .from("chat_documents")
      .select("content, thread_id")
      .eq("id", documentId)
      .single();

    if (!document) {
      return { error: "Document not found" };
    }

    // Update the document with the suggestion content
    const { data, error } = await supabase
      .from("chat_documents")
      .update({
        content: suggestion.content,
      })
      .eq("id", documentId)
      .select()
      .single();

    if (error) {
      console.error(
        `Error applying suggestion ${suggestionId} to document ${documentId}:`,
        error,
      );
      return { error: "Failed to apply suggestion" };
    }

    // Delete the suggestion
    await supabase.from("chat_suggestions").delete().eq("id", suggestionId);

    // Revalidate the chat paths
    revalidatePath(`/chat/${document.thread_id}`);

    return { data };
  } catch (error) {
    console.error("Unexpected error in applySuggestion:", error);
    return { error: "An unexpected error occurred" };
  }
}

import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// Define types for vote data to help with TypeScript errors
type VoteType = 'up' | 'down';

interface ChatVote {
  id: string;
  message_id: string;
  user_id: string;
  value: VoteType;
  created_at: string;
}

interface ChatMessage {
  id: string;
  thread_id: string;
}

// GET handler to fetch votes for a chatId
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const chatId = url.searchParams.get("chatId");

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Check if user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Find all messages for this thread
    // Bypass TypeScript with any type
    const supabaseAny = supabase as any;
    const { data: messages, error: messagesError } = await supabaseAny
      .schema('chats')
      .from('messages')
      .select('id')
      .eq('thread_id', chatId);

    if (messagesError) {
      console.error("Error fetching messages:", messagesError);
      return NextResponse.json(
        { error: "Failed to fetch messages" },
        { status: 500 }
      );
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json([]);
    }

    // Cast messages to any type to avoid TypeScript errors
    const messageIds = messages.map((msg: any) => msg.id);

    // Get all votes for these messages
    // Using the any-typed client
    const { data, error } = await supabaseAny
      .schema('chats')
      .from('votes')
      .select('*')
      .in('message_id', messageIds);

    if (error) {
      console.error("Error fetching votes:", error);
      return NextResponse.json(
        { error: "Failed to fetch votes" },
        { status: 500 }
      );
    }

    // Transform data to match expected client format
    const transformedVotes = (data || []).map((vote: any) => ({
      chatId,
      messageId: vote.message_id,
      isUpvoted: vote.value === 'up'
    }));

    return NextResponse.json(transformedVotes);
  } catch (error) {
    console.error("Unexpected error fetching votes:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

// PATCH handler to update or create a vote
export async function PATCH(req: NextRequest) {
  try {
    const { chatId, messageId, type } = await req.json();

    if (!messageId || !type) {
      return NextResponse.json(
        { error: "Message ID and vote type are required" },
        { status: 400 }
      );
    }

    if (type !== "up" && type !== "down") {
      return NextResponse.json(
        { error: "Vote type must be 'up' or 'down'" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Check if user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Use any type to bypass TypeScript errors
    const supabaseAny = supabase as any;

    // Check if a vote already exists
    const { data: existingVote, error: fetchError } = await supabaseAny
      .schema('chats')
      .from('votes')
      .select('id, value')
      .eq('message_id', messageId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (fetchError) {
      console.error("Error finding existing vote:", fetchError);
      return NextResponse.json(
        { error: "Failed to check existing vote" },
        { status: 500 }
      );
    }

    if (existingVote) {
      // If the vote is the same, remove it (toggle off)
      if (existingVote.value === type) {
        const { error } = await supabaseAny
          .schema('chats')
          .from('votes')
          .delete()
          .eq('id', existingVote.id);

        if (error) {
          console.error("Error removing vote:", error);
          return NextResponse.json(
            { error: "Failed to remove vote" },
            { status: 500 }
          );
        }

        return NextResponse.json({ action: "removed" });
      }
      
      // Otherwise, update the vote
      const { error } = await supabaseAny
        .schema('chats')
        .from('votes')
        .update({ value: type })
        .eq('id', existingVote.id);

      if (error) {
        console.error("Error updating vote:", error);
        return NextResponse.json(
          { error: "Failed to update vote" },
          { status: 500 }
        );
      }

      return NextResponse.json({ action: "updated" });
    }

    // Create a new vote
    const { error } = await supabaseAny
      .schema('chats')
      .from('votes')
      .insert({
        message_id: messageId,
        user_id: user.id,
        value: type,
      });

    if (error) {
      console.error("Error adding vote:", error);
      return NextResponse.json(
        { error: "Failed to add vote" },
        { status: 500 }
      );
    }

    return NextResponse.json({ action: "added" });
  } catch (error) {
    console.error("Unexpected error handling vote:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
} 
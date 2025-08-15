"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// Import types and base API functions
import {
  fetchFeaturedEvent,
  fetchEventsByStatus,
  fetchUserEvents,
  joinEvent as joinEventBase,
  leaveEvent as leaveEventBase,
  getEventLeaderboard,
  type Event,
  type EventParticipation,
} from "@/lib/api/events";

// Re-export the base API functions
export {
  fetchFeaturedEvent,
  fetchEventsByStatus,
  fetchUserEvents,
  getEventLeaderboard,
  type Event,
  type EventParticipation,
};

/**
 * Enhanced server action that joins a user to an event and handles revalidation
 */
export async function joinEvent(eventId: string, agentId: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return { error: "You must be logged in to join an event" };
    }

    const userId = data.user.id;

    // Check if user already joined this event
    const { data: existingParticipation } = await (supabase as any)
      .from("event_participations")
      .select("id")
      .match({ event_id: eventId, user_id: userId })
      .maybeSingle();

    if (existingParticipation) {
      return { error: "You have already joined this event" };
    }

    // Join the event
    await joinEventBase(eventId, agentId, userId);

    // Update participant count in the event
    const { error: updateError } = await (supabase as any).rpc(
      "increment_event_participants",
      {
        event_id: eventId,
      },
    );

    if (updateError) {
      console.error("Error updating participant count:", updateError);
    }

    revalidatePath("/events");
    revalidatePath(`/events/${eventId}`);

    return { success: true };
  } catch (error) {
    console.error("Error joining event:", error);
    return { error: "Failed to join event. Please try again." };
  }
}

/**
 * Enhanced server action that removes a user from an event and handles revalidation
 */
export async function leaveEvent(eventId: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return { error: "You must be logged in to leave an event" };
    }

    const userId = data.user.id;

    // Check if user has joined this event
    const { data: existingParticipation } = await (supabase as any)
      .from("event_participations")
      .select("id")
      .match({ event_id: eventId, user_id: userId })
      .maybeSingle();

    if (!existingParticipation) {
      return { error: "You have not joined this event" };
    }

    // Leave the event
    await leaveEventBase(eventId, userId);

    // Update participant count in the event
    const { error: updateError } = await (supabase as any).rpc(
      "decrement_event_participants",
      {
        event_id: eventId,
      },
    );

    if (updateError) {
      console.error("Error updating participant count:", updateError);
    }

    revalidatePath("/events");
    revalidatePath(`/events/${eventId}`);

    return { success: true };
  } catch (error) {
    console.error("Error leaving event:", error);
    return { error: "Failed to leave event. Please try again." };
  }
}

/**
 * Check if the current user is participating in a given event
 */
export async function getUserParticipationStatus(eventId: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return { isParticipating: false };
    }

    const userId = data.user.id;

    // Check if user has joined this event
    const { data: existingParticipation } = await (supabase as any)
      .from("event_participations")
      .select("id, agent_id, agent_name, joined_at")
      .match({ event_id: eventId, user_id: userId })
      .maybeSingle();

    if (!existingParticipation) {
      return { isParticipating: false };
    }

    return {
      isParticipating: true,
      participation: existingParticipation,
    };
  } catch (error) {
    console.error("Error checking participation status:", error);
    return {
      isParticipating: false,
      error: "Failed to check participation status",
    };
  }
}

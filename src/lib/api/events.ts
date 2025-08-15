/**
 * API actions related to events
 */
import { createClient } from "@/utils/supabase/server";
import type { Json } from "@/types/supabase";

// Event-related types
export interface Event {
  id: string;
  title: string;
  description: string;
  status: "draft" | "upcoming" | "live" | "completed" | "cancelled";
  start_date: string;
  end_date: string;
  prize: string;
  benchmark_id: string;
  benchmark_name: string;
  has_prediction_market: boolean;
  created_at: string;
  updated_at: string;
  featured: boolean;
  participants_count: number;
  winner_id?: string;
  winner_name?: string;
  runner_up_id?: string;
  runner_up_name?: string;
}

export interface EventParticipation {
  id: string;
  event_id: string;
  user_id: string;
  agent_id: string;
  agent_name: string;
  joined_at: string;
  rank?: number;
  score?: number;
}

// Database schema for events (used by Supabase)
interface EventsSchema {
  events: {
    Row: Event;
  };
  event_participations: {
    Row: EventParticipation;
  };
  agents: {
    Row: {
      id: string;
      name: string;
      description?: string;
    };
  };
}

// Extend Database type for the events schema
interface EventsDatabase {
  public: {
    Tables: EventsSchema;
  };
}

/**
 * Fetch the currently featured event
 */
export async function fetchFeaturedEvent(): Promise<Event | null> {
  const supabase = await createClient();

  // Cast supabase to include our schema
  const { data, error } = await (supabase as any)
    .from("events")
    .select("*")
    .eq("featured", true)
    .eq("status", "live")
    .single();

  if (error) {
    console.error("Error fetching featured event:", error);
    return null;
  }

  return data as Event;
}

/**
 * Fetch events with a specific status
 */
export async function fetchEventsByStatus(
  status: Event["status"],
): Promise<Event[]> {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from("events")
    .select("*")
    .eq("status", status)
    .order("start_date", { ascending: status === "upcoming" })
    .order("end_date", { ascending: false });

  if (error) {
    console.error(`Error fetching ${status} events:`, error);
    return [];
  }

  return data as Event[];
}

/**
 * Fetch all events a user is participating in
 */
export async function fetchUserEvents(userId: string) {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from("event_participations")
    .select(
      `
      *,
      events:event_id (*)
    `,
    )
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching user events:", error);
    return [];
  }

  return data.map((item: any) => ({
    participation: item as EventParticipation,
    event: item.events as Event,
  }));
}

/**
 * Join a user to an event with a specific agent
 */
export async function joinEvent(
  eventId: string,
  agentId: string,
  userId: string,
): Promise<EventParticipation> {
  const supabase = await createClient();

  // First, get the agent name
  const { data: agentData, error: agentError } = await (supabase as any)
    .from("agents")
    .select("name")
    .eq("id", agentId)
    .single();

  if (agentError) {
    console.error("Error fetching agent details:", agentError);
    throw new Error("Could not fetch agent details");
  }

  // Then join the event
  const { data, error } = await (supabase as any)
    .from("event_participations")
    .insert({
      event_id: eventId,
      user_id: userId,
      agent_id: agentId,
      agent_name: agentData.name,
      joined_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("Error joining event:", error);
    throw new Error("Could not join event");
  }

  return data as EventParticipation;
}

/**
 * Remove a user from an event
 */
export async function leaveEvent(
  eventId: string,
  userId: string,
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await (supabase as any)
    .from("event_participations")
    .delete()
    .match({ event_id: eventId, user_id: userId });

  if (error) {
    console.error("Error leaving event:", error);
    throw new Error("Could not leave event");
  }

  return true;
}

/**
 * Get the leaderboard for a specific event
 */
export async function getEventLeaderboard(eventId: string) {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from("event_participations")
    .select(
      `
      *,
      users:user_id (email, full_name)
    `,
    )
    .eq("event_id", eventId)
    .order("rank", { ascending: true });

  if (error) {
    console.error("Error fetching event leaderboard:", error);
    return [];
  }

  return data.map((item: any) => ({
    participation: item as EventParticipation,
    user: item.users,
  }));
}

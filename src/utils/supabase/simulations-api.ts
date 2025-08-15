import { createClient } from "./server";

// Type definitions for supabase
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      simulation_engines: {
        Row: {
          id: string;
          name: string;
          version?: string;
          description?: string;
          status: string;
          category?: string;
          compatible_agents?: string[];
          total_instances?: number;
          created_at?: string;
          [key: string]: any;
        };
        Insert: {
          id?: string;
          name: string;
          version?: string;
          description?: string;
          status?: string;
          category?: string;
          compatible_agents?: string[];
          total_instances?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          version?: string;
          description?: string;
          status?: string;
          category?: string;
          compatible_agents?: string[];
          total_instances?: number;
          created_at?: string;
        };
      };
      simulation_instances: {
        Row: {
          id: string;
          engine_id: string;
          name: string;
          description?: string;
          creator_id: string;
          status:
            | "draft"
            | "queued"
            | "running"
            | "paused"
            | "completed"
            | "failed"
            | "cancelled";
          visibility: "public" | "private" | "unlisted";
          created_at: string;
          started_at?: string;
          completed_at?: string;
          paused_at?: string;
          resumed_at?: string;
          progress?: number;
          [key: string]: any;
        };
        Insert: {
          id?: string;
          engine_id: string;
          name: string;
          description?: string;
          creator_id: string;
          status?: string;
          visibility?: "public" | "private" | "unlisted";
          created_at?: string;
          started_at?: string;
          completed_at?: string;
          paused_at?: string;
          resumed_at?: string;
          progress?: number;
        };
        Update: {
          id?: string;
          engine_id?: string;
          name?: string;
          description?: string;
          creator_id?: string;
          status?: string;
          visibility?: "public" | "private" | "unlisted";
          created_at?: string;
          started_at?: string;
          completed_at?: string;
          paused_at?: string;
          resumed_at?: string;
          progress?: number;
        };
      };
      simulation_participants: {
        Row: {
          id: string;
          simulation_id: string;
          agent_id: string;
          status: string;
          settings?: Json;
          created_at: string;
          [key: string]: any;
        };
        Insert: {
          id?: string;
          simulation_id: string;
          agent_id: string;
          status?: string;
          settings?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          simulation_id?: string;
          agent_id?: string;
          status?: string;
          settings?: Json;
          created_at?: string;
        };
      };
      simulation_logs: {
        Row: {
          id: string;
          simulation_id: string;
          level: string;
          message: string;
          details?: Json;
          timestamp: string;
          [key: string]: any;
        };
        Insert: {
          id?: string;
          simulation_id: string;
          level: string;
          message: string;
          details?: Json;
          timestamp?: string;
        };
        Update: {
          id?: string;
          simulation_id?: string;
          level?: string;
          message?: string;
          details?: Json;
          timestamp?: string;
        };
      };
      agents: {
        Row: {
          id: string;
          name: string;
          type: string;
          description?: string;
          creator: string;
          rating?: number;
          strategy?: string;
          status: string;
          [key: string]: any;
        };
        Insert: {
          id?: string;
          name: string;
          type: string;
          description?: string;
          creator: string;
          rating?: number;
          strategy?: string;
          status?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: string;
          description?: string;
          creator?: string;
          rating?: number;
          strategy?: string;
          status?: string;
        };
      };
    };
  };
}

// Type definitions for our simulation models
export type SimulationEngine =
  Database["public"]["Tables"]["simulation_engines"]["Row"];
export type SimulationInstance =
  Database["public"]["Tables"]["simulation_instances"]["Row"] & {
    engine_details?: SimulationEngine;
  };
export type SimulationParticipant =
  Database["public"]["Tables"]["simulation_participants"]["Row"];
export type SimulationLog =
  Database["public"]["Tables"]["simulation_logs"]["Row"];
export type Agent = Database["public"]["Tables"]["agents"]["Row"];

/**
 * Fetches all available simulation engines
 */
export async function fetchSimulationEngines(): Promise<SimulationEngine[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_engines")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching simulation engines:", error);
    throw error;
  }

  return data || [];
}

/**
 * Fetches a specific simulation engine by ID
 */
export async function fetchSimulationEngine(
  id: string,
): Promise<SimulationEngine | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_engines")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(`Error fetching simulation engine with ID ${id}:`, error);
    return null;
  }

  return data;
}

/**
 * Fetches all simulations for a specific user
 */
export async function fetchUserSimulations(
  userId: string,
): Promise<SimulationInstance[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_instances")
    .select(
      `
      *,
      engine_details:simulation_engines(*)
    `,
    )
    .eq("creator_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Error fetching simulations for user ${userId}:`, error);
    throw error;
  }

  // Transform the data to match the expected format
  return (data || []).map((simulation) => ({
    ...simulation,
    engine_name: simulation.simulation_engines?.name || "Unknown Engine",
  }));
}

/**
 * Fetches a specific simulation instance by ID
 */
export async function fetchSimulationInstance(
  instanceId: string,
): Promise<SimulationInstance | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_instances")
    .select(
      `
      *,
      engine_details:simulation_engines(*)
    `,
    )
    .eq("id", instanceId)
    .single();

  if (error) {
    console.error(
      `Error fetching simulation instance with ID ${instanceId}:`,
      error,
    );
    return null;
  }

  return data;
}

/**
 * Fetches all participants for a specific simulation instance
 */
export async function fetchSimulationParticipants(
  simulationId: string,
): Promise<SimulationParticipant[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_participants")
    .select("*")
    .eq("simulation_id", simulationId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(
      `Error fetching participants for simulation ${simulationId}:`,
      error,
    );
    throw error;
  }

  return data || [];
}

/**
 * Fetches simulation logs for a specific instance with optional limit
 */
export async function fetchSimulationLogs(
  simulationId: string,
  limit?: number,
): Promise<SimulationLog[]> {
  const supabase = await createClient();

  let query = supabase
    .from("simulation_logs")
    .select("*")
    .eq("simulation_id", simulationId)
    .order("timestamp", { ascending: false });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error(`Error fetching logs for simulation ${simulationId}:`, error);
    throw error;
  }

  return data || [];
}

/**
 * Creates a new simulation instance
 */
export async function createSimulationInstance(simulation: {
  engine_id: string;
  name: string;
  description?: string;
  creator_id: string;
  config: Json;
}): Promise<SimulationInstance | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_instances")
    .insert({
      ...simulation,
      status: "draft",
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating simulation instance:", error);
    throw error;
  }

  return data;
}

/**
 * Updates an existing simulation instance
 */
export async function updateSimulationInstance(
  instanceId: string,
  updates: Partial<
    Database["public"]["Tables"]["simulation_instances"]["Update"]
  >,
): Promise<SimulationInstance | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_instances")
    .update(updates)
    .eq("id", instanceId)
    .select()
    .single();

  if (error) {
    console.error(
      `Error updating simulation instance with ID ${instanceId}:`,
      error,
    );
    throw error;
  }

  return data;
}

/**
 * Pauses a running simulation
 */
export async function pauseSimulation(
  instanceId: string,
): Promise<SimulationInstance | null> {
  return updateSimulationInstance(instanceId, {
    status: "paused",
    paused_at: new Date().toISOString(),
  });
}

/**
 * Resumes a paused simulation
 */
export async function resumeSimulation(
  instanceId: string,
): Promise<SimulationInstance | null> {
  return updateSimulationInstance(instanceId, {
    status: "running",
    resumed_at: new Date().toISOString(),
  });
}

/**
 * Fetch all engines compatible with a specific agent type
 */
export async function fetchCompatibleEngines(
  agentType: string,
): Promise<SimulationEngine[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_engines")
    .select("*")
    .contains("compatible_agents", [agentType])
    .eq("status", "active");

  if (error) {
    console.error(
      `Error fetching compatible engines for agent type ${agentType}:`,
      error,
    );
    throw error;
  }

  return data || [];
}

/**
 * Fetch all agents compatible with a specific engine
 */
export async function fetchCompatibleAgents(
  engineId: string,
): Promise<Agent[]> {
  const supabase = await createClient();

  // First, get the engine to find out what agent types it supports
  const { data: engine, error: engineError } = await supabase
    .from("simulation_engines")
    .select("compatible_agents")
    .eq("id", engineId)
    .single();

  if (engineError || !engine) {
    console.error(`Error fetching engine ${engineId}:`, engineError);
    return [];
  }

  const compatibleTypes = engine.compatible_agents || [];

  // Then, query for agents that match the compatible types
  const { data: agents, error: agentsError } = await supabase
    .from("agents")
    .select("*")
    .in("type", compatibleTypes)
    .eq("status", "active");

  if (agentsError) {
    console.error(
      `Error fetching compatible agents for engine ${engineId}:`,
      agentsError,
    );
    return [];
  }

  return agents || [];
}

export async function fetchSimulationEnginesByCategory(category: string) {
  const supabase = await createClient();

  const query = supabase
    .from("simulation_engines")
    .select("*")
    .eq("status", "active");

  if (category !== "all") {
    query.eq("category", category);
  }

  const { data, error } = await query.order("total_instances", {
    ascending: false,
  });

  if (error) {
    console.error(`Error fetching ${category} simulation engines:`, error);
    return [];
  }

  return data as SimulationEngine[];
}

export async function fetchSimulationInstances(
  engineId: string,
  status?: string,
) {
  const supabase = await createClient();

  let query = supabase
    .from("simulation_instances")
    .select("*")
    .eq("engine_id", engineId);

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching simulation instances:", error);
    return [];
  }

  return data as SimulationInstance[];
}

export async function createDetailedSimulationInstance(
  engineId: string,
  instanceData: {
    name: string;
    description: string;
    visibility: SimulationInstance["visibility"];
    configuration: Record<string, any>;
    agents: string[];
    create_market: boolean;
    run_immediately: boolean;
    scheduled_start?: string;
    max_duration?: number;
    duration_unit?: "minutes" | "hours" | "days";
  },
  userId: string,
  userName: string,
) {
  const supabase = await createClient();

  // Fetch engine details first
  const { data: engineData, error: engineError } = await supabase
    .from("simulation_engines")
    .select("name, version")
    .eq("id", engineId)
    .single();

  if (engineError) {
    console.error("Error fetching engine details:", engineError);
    throw new Error("Could not fetch engine details");
  }

  // Calculate when the simulation should start
  let startedAt = null;
  if (instanceData.run_immediately) {
    startedAt = new Date().toISOString();
  } else if (instanceData.scheduled_start) {
    startedAt = new Date(instanceData.scheduled_start).toISOString();
  }

  // Calculate estimated completion time
  let estimatedCompletionTime = null;
  if (startedAt && instanceData.max_duration) {
    const completionDate = new Date(startedAt);

    if (instanceData.duration_unit === "minutes") {
      completionDate.setMinutes(
        completionDate.getMinutes() + instanceData.max_duration,
      );
    } else if (instanceData.duration_unit === "hours") {
      completionDate.setHours(
        completionDate.getHours() + instanceData.max_duration,
      );
    } else if (instanceData.duration_unit === "days") {
      completionDate.setDate(
        completionDate.getDate() + instanceData.max_duration,
      );
    }

    estimatedCompletionTime = completionDate.toISOString();
  }

  // Create simulation instance
  const { data: simulationData, error: simulationError } = await supabase
    .from("simulation_instances")
    .insert({
      engine_id: engineId,
      engine_name: engineData.name,
      engine_version: engineData.version,
      name: instanceData.name,
      description: instanceData.description,
      status: startedAt
        ? "running"
        : instanceData.scheduled_start
          ? "queued"
          : "draft",
      creator_id: userId,
      creator_name: userName,
      visibility: instanceData.visibility,
      created_at: new Date().toISOString(),
      started_at: startedAt,
      configuration: instanceData.configuration,
      progress: startedAt ? 0 : null,
      has_market: instanceData.create_market,
      estimated_completion_time: estimatedCompletionTime,
      total_viewers: 0,
    })
    .select()
    .single();

  if (simulationError) {
    console.error("Error creating simulation instance:", simulationError);
    throw new Error("Could not create simulation instance");
  }

  // If market was requested, create a related market
  if (instanceData.create_market) {
    // Create market logic would go here
    // This would be another API call to create a market
  }

  // Add agents as participants
  if (instanceData.agents && instanceData.agents.length > 0) {
    // Fetch agent details
    const { data: agentsData, error: agentsError } = await supabase
      .from("agents")
      .select("id, name, type, description, creator, rating, strategy")
      .in("id", instanceData.agents);

    if (agentsError) {
      console.error("Error fetching agent details:", agentsError);
      // Don't throw here, but log the error
    } else if (agentsData) {
      // Create participant entries
      const participantInserts = agentsData.map((agent) => ({
        simulation_id: simulationData.id,
        agent_id: agent.id,
        agent_name: agent.name,
        agent_type: agent.type,
        agent_description: agent.description,
        creator: agent.creator,
        rating: agent.rating || null,
        strategy: agent.strategy || null,
        current_score: 0,
        current_returns: 0,
      }));

      const { error: participantsError } = await supabase
        .from("simulation_participants")
        .insert(participantInserts);

      if (participantsError) {
        console.error(
          "Error adding simulation participants:",
          participantsError,
        );
        // Don't throw here, but log the error
      }
    }
  }

  // If simulation is starting immediately, log the start
  if (startedAt) {
    const { error: logError } = await supabase.from("simulation_logs").insert({
      simulation_id: simulationData.id,
      timestamp: new Date().toISOString(),
      level: "INFO",
      message: "Simulation initialized",
    });

    if (logError) {
      console.error("Error creating simulation log:", logError);
      // Don't throw here, but log the error
    }
  }

  return simulationData as SimulationInstance;
}

export async function updateSimulationStatus(
  simulationId: string,
  status: SimulationInstance["status"],
  progress?: number,
) {
  const supabase = await createClient();

  const updates: any = { status };
  if (progress !== undefined) {
    updates.progress = progress;
  }

  // Add timestamps based on status
  if (status === "running" && !updates.started_at) {
    updates.started_at = new Date().toISOString();
  } else if (status === "completed") {
    updates.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("simulation_instances")
    .update(updates)
    .eq("id", simulationId)
    .select()
    .single();

  if (error) {
    console.error("Error updating simulation status:", error);
    throw new Error("Could not update simulation status");
  }

  // Add a log entry for this status change
  const { error: logError } = await supabase.from("simulation_logs").insert({
    simulation_id: simulationId,
    timestamp: new Date().toISOString(),
    level: "INFO",
    message: `Simulation ${status}`,
  });

  if (logError) {
    console.error("Error creating status log:", logError);
    // Don't throw, just log the error
  }

  return data as SimulationInstance;
}

export async function incrementSimulationViewers(simulationId: string) {
  const supabase = await createClient();

  const { error } = await supabase.rpc("increment_simulation_viewers", {
    simulation_id: simulationId,
  });

  if (error) {
    console.error("Error incrementing simulation viewers:", error);
    return false;
  }

  return true;
}

// Add a participant to a simulation
export async function addSimulationParticipant(
  simulationId: string,
  agentId: string,
  settings?: Json,
): Promise<SimulationParticipant | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_participants")
    .insert({
      simulation_id: simulationId,
      agent_id: agentId,
      status: "pending",
      settings,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error(
      `Error adding participant to simulation ${simulationId}:`,
      error,
    );
    throw error;
  }

  return data;
}

// Add a log entry to a simulation
export async function addSimulationLog(
  simulationId: string,
  level: "info" | "warning" | "error" | "debug",
  message: string,
  details?: Json,
): Promise<SimulationLog | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("simulation_logs")
    .insert({
      simulation_id: simulationId,
      level,
      message,
      details,
      timestamp: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error(`Error adding log to simulation ${simulationId}:`, error);
    throw error;
  }

  return data;
}

// Check if an agent is compatible with an engine
export async function isAgentCompatibleWithEngine(
  agentId: string,
  engineId: string,
): Promise<boolean> {
  const supabase = await createClient();

  // Get the agent
  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select("type")
    .eq("id", agentId)
    .single();

  if (agentError || !agent) {
    console.error(`Error fetching agent ${agentId}:`, agentError);
    return false;
  }

  // Get the engine
  const { data: engine, error: engineError } = await supabase
    .from("simulation_engines")
    .select("compatible_agents")
    .eq("id", engineId)
    .single();

  if (engineError || !engine) {
    console.error(`Error fetching engine ${engineId}:`, engineError);
    return false;
  }

  // Check if the agent type is in the engine's compatible_agents array
  return (engine.compatible_agents || []).includes(agent.type);
}

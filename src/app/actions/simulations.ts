"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createDetailedSimulationInstance,
  updateSimulationStatus,
  incrementSimulationViewers,
  SimulationInstance,
} from "@/utils/supabase/simulations-api";

export async function createSimulation(formData: FormData): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getUser();

    if (!session) {
      throw new Error("You must be logged in to create a simulation");
    }

    const userId = session.user.id;
    const userName = session.user.user_metadata?.full_name || "Anonymous";

    const engineId = formData.get("engineId") as string;
    const name = formData.get("simulation_name") as string;
    const description = formData.get("simulation_description") as string;
    const visibility = formData.get(
      "simulation_visibility",
    ) as SimulationInstance["visibility"];
    const runImmediately = formData.get("run_immediately") === "on";
    const createMarket = formData.get("create_market") === "on";

    // Validate required fields
    if (!engineId || !name) {
      throw new Error("Engine ID and simulation name are required");
    }

    // Get scheduling information
    let scheduledStart: string | undefined = undefined;
    if (!runImmediately) {
      const startDate = formData.get("start_date") as string;
      const startTime = formData.get("start_time") as string;

      if (startDate && startTime) {
        scheduledStart = `${startDate}T${startTime}:00`;
      }
    }

    // Get duration information
    const maxDuration = formData.get("duration")
      ? parseInt(formData.get("duration") as string)
      : undefined;
    const durationUnit = formData.get("duration_unit") as
      | "minutes"
      | "hours"
      | "days"
      | undefined;

    // Collect configuration settings
    // This would vary based on the engine, so we need to dynamically handle it
    // For now, we'll collect all form fields that start with 'config_'
    const configuration: Record<string, any> = {};
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("config_")) {
        const configKey = key.replace("config_", "");

        // Handle boolean values from checkboxes
        if (value === "on") {
          configuration[configKey] = true;
        } else if (value === "off") {
          configuration[configKey] = false;
        } else {
          // Try to parse numbers if applicable
          const numValue = parseFloat(value as string);
          configuration[configKey] = isNaN(numValue) ? value : numValue;
        }
      }
    }

    // Collect selected agents
    const selectedAgents: string[] = [];
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("agent_") && value === "on") {
        const agentId = key.replace("agent_", "");
        selectedAgents.push(agentId);
      }
    }

    // Create the simulation
    const simulation = await createDetailedSimulationInstance(
      engineId,
      {
        name,
        description,
        visibility,
        configuration,
        agents: selectedAgents,
        create_market: createMarket,
        run_immediately: runImmediately,
        scheduled_start: scheduledStart,
        max_duration: maxDuration,
        duration_unit: durationUnit,
      },
      userId,
      userName,
    );

    // Revalidate related paths
    revalidatePath("/simulations");
    revalidatePath(`/simulations/${engineId}`);

    // Redirect to the simulation detail page
    redirect(`/simulations/${engineId}/${simulation.id}`);
  } catch (error) {
    console.error("Error creating simulation:", error);
    // For form actions with void return, we need to handle errors differently
    // Often this means showing an error UI or redirecting to an error page
    redirect(
      `/simulations/${formData.get("engineId")}?error=Failed to create simulation`,
    );
  }
}

export async function pauseSimulation(formData: FormData): Promise<void> {
  try {
    const simulationId = formData.get("simulationId") as string;
    if (!simulationId) {
      throw new Error("Simulation ID is required");
    }

    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getUser();

    if (!session) {
      throw new Error("You must be logged in to pause a simulation");
    }

    // Get the simulation to check permissions
    const { data: simulation } = await supabase
      .from("simulation_instances")
      .select("engine_id, creator_id")
      .eq("id", simulationId)
      .single();

    if (!simulation) {
      throw new Error("Simulation not found");
    }

    // Check if user is the creator
    const userId = session.user.id;
    if (simulation.creator_id !== userId) {
      // In a real app, you might check for admin permissions here too
      throw new Error("You don't have permission to pause this simulation");
    }

    // Update the simulation status
    await updateSimulationStatus(simulationId, "paused");

    // Revalidate paths
    revalidatePath("/simulations");
    revalidatePath(`/simulations/${simulation.engine_id}`);
    revalidatePath(`/simulations/${simulation.engine_id}/${simulationId}`);

    // Redirect back to the current page
    redirect(`/simulations/${simulation.engine_id}/${simulationId}`);
  } catch (error) {
    console.error("Error pausing simulation:", error);
    // For form actions with void return, we handle errors differently
    const errorMessage =
      error instanceof Error ? error.message : "Failed to pause simulation";
    redirect(`/simulations?error=${encodeURIComponent(errorMessage)}`);
  }
}

export async function resumeSimulation(formData: FormData): Promise<void> {
  try {
    const simulationId = formData.get("simulationId") as string;
    if (!simulationId) {
      throw new Error("Simulation ID is required");
    }

    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getUser();

    if (!session) {
      throw new Error("You must be logged in to resume a simulation");
    }

    // Get the simulation to check permissions
    const { data: simulation } = await supabase
      .from("simulation_instances")
      .select("engine_id, creator_id")
      .eq("id", simulationId)
      .single();

    if (!simulation) {
      throw new Error("Simulation not found");
    }

    // Check if user is the creator
    const userId = session.user.id;
    if (simulation.creator_id !== userId) {
      // In a real app, you might check for admin permissions here too
      throw new Error("You don't have permission to resume this simulation");
    }

    // Update the simulation status
    await updateSimulationStatus(simulationId, "running");

    // Revalidate paths
    revalidatePath("/simulations");
    revalidatePath(`/simulations/${simulation.engine_id}`);
    revalidatePath(`/simulations/${simulation.engine_id}/${simulationId}`);

    // Redirect back to the current page
    redirect(`/simulations/${simulation.engine_id}/${simulationId}`);
  } catch (error) {
    console.error("Error resuming simulation:", error);
    // For form actions with void return, we handle errors differently
    const errorMessage =
      error instanceof Error ? error.message : "Failed to resume simulation";
    redirect(`/simulations?error=${encodeURIComponent(errorMessage)}`);
  }
}

export async function viewSimulation(simulationId: string) {
  try {
    // Increment the view count
    await incrementSimulationViewers(simulationId);

    // No revalidation needed as this doesn't affect the UI immediately
    return { success: true };
  } catch (error) {
    console.error("Error tracking simulation view:", error);
    // Don't return an error to the user as this is not critical
    return { success: true };
  }
}

export async function getSimulationData(simulationId: string) {
  try {
    const supabase = await createClient();

    const { data: simulation, error } = await supabase
      .from("simulation_instances")
      .select(
        `
        *,
        participants:simulation_participants(*)
      `,
      )
      .eq("id", simulationId)
      .single();

    if (error) {
      console.error("Error fetching simulation data:", error);
      return { error: "Failed to fetch simulation data" };
    }

    return {
      success: true,
      data: simulation,
    };
  } catch (error) {
    console.error("Error getting simulation data:", error);
    return { error: "Failed to get simulation data. Please try again." };
  }
}

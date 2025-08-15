import { createClient } from "@/utils/supabase/server";

/**
 * Gets the currently authenticated user from the session
 * @returns The user object if authenticated, null otherwise
 */
export async function getUser() {
  const supabase = await createClient();
  // Use getUser() which is more secure as it verifies with the Supabase Auth server
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Get additional user details if needed
  const { data: userDetails } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    ...user,
    profile: userDetails || null,
  };
}

/**
 * Checks if the current user has a specific permission
 * @param resourceType The type of resource to check permissions for
 * @param resourceId The ID of the resource
 * @param action The action to check ('view', 'edit', 'delete', etc.)
 * @returns Boolean indicating if the user has permission
 */
export async function hasPermission(
  resourceType: string,
  resourceId: string,
  action: string,
) {
  const user = await getUser();

  if (!user) {
    return false;
  }

  // For now, we'll implement a simple check based on ownership
  // In a real app, you'd have a more sophisticated permissions system
  const supabase = await createClient();

  if (resourceType === "simulation") {
    const { data } = await supabase
      .from("simulation_instances")
      .select("creator_id")
      .eq("id", resourceId)
      .single();

    if (!data) {
      return false;
    }

    // Creator can do anything
    if (data.creator_id === user.id) {
      return true;
    }

    // For public simulations, anyone can view
    if (action === "view") {
      const { data: simData } = await supabase
        .from("simulation_instances")
        .select("visibility")
        .eq("id", resourceId)
        .single();

      return simData?.visibility === "public";
    }
  }

  // Default to false for any other resource or action
  return false;
}

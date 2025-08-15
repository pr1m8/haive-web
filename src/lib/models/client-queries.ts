import { createClient } from "@/utils/supabase/client";
import { Model, ModelWithDetails, Provider } from "./types";

/**
 * Get all models with their related details from the database
 */
export async function getAllModelsWithDetails() {
  const supabase = createClient();

  const { data, error } = await supabase.from("llm_models").select(`
      id,
      name,
      display_name,
      provider_id,
      mode,
      max_tokens,
      max_input_tokens,
      max_output_tokens,
      description,
      is_active,
      created_at,
      updated_at,
      provider:provider_types(*)
    `);

  if (error) {
    console.error("Error fetching models with details:", error);
    return [];
  }

  return data || [];
}

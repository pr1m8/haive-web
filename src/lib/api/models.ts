/**
 * API actions related to models (LLM, pricing, etc.)
 */
import { createClient as createServerClient } from "@/utils/supabase/server";
import type { Database } from "@/types/supabase";
import type { Model, ModelWithDetails } from "@/lib/models/types";

/**
 * Create a new LLM model in the database
 */
export async function createLLMModel(
  modelData: Database["models"]["Tables"]["llm_models"]["Insert"],
) {
  const supabase = await createServerClient();

  try {
    const { data: model, error } = await supabase
      .schema("models")
      .from("llm_models")
      .insert(modelData)
      .select()
      .single();

    if (error) throw error;

    const { error: priceError } = await supabase
      .schema("models")
      .from("llm_pricing")
      .insert({
        model_id: model.id,
        currency: "USD",
        input_cost_per_token: 0,
        output_cost_per_token: 0,
      });

    if (priceError) {
      await supabase
        .schema("models")
        .from("llm_models")
        .delete()
        .eq("id", model.id);
      throw priceError;
    }

    return model;
  } catch (error) {
    throw new Error(`LLM Model creation failed: ${error}`);
  }
}

/**
 * Get all active models with provider details
 */
export async function getModels(): Promise<{
  models: ModelWithDetails[];
  error: any;
}> {
  const supabase = await createServerClient();

  try {
    // Query the models schema directly
    const { data: modelsData, error: modelsError } = await supabase
      .schema("models")
      .from("llm_models")
      .select(
        `
        id,
        name,
        display_name,
        provider_id,
        description,
        max_tokens,
        is_active,
        providers:provider_id (
          id,
          name,
          display_name,
          description
        )
      `,
      )
      .eq("is_active", true);

    if (modelsError) {
      console.error("Error fetching models:", modelsError);
      return { models: [], error: modelsError };
    }

    // Transform the data to match the expected interface
    const models: ModelWithDetails[] = modelsData.map((model) => ({
      id: model.id,
      provider_id: model.provider_id,
      model_id: model.id,
      name: model.name,
      display_name: model.display_name,
      description: model.description || "",
      is_active: model.is_active || false,
      max_tokens: model.max_tokens || 0,
      max_input_tokens: 0, // Default values
      max_output_tokens: 0, // Default values
      mode: "chat",
      created_at: "",
      updated_at: "",
      provider: model.providers as any,
    }));

    return { models, error: null };
  } catch (error) {
    console.error("Error in getModels action:", error);
    return { models: [], error };
  }
}

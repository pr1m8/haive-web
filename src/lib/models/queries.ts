import { createClient } from "@/utils/supabase/server";
import {
  Model,
  ModelCapability,
  ModelPricing,
  ModelWithDetails,
  Provider,
} from "./types";

/**
 * Fetch all providers from the database
 */
export async function getProviders(): Promise<Provider[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("provider_types").select("*");

  if (error) {
    console.error("Error fetching providers:", error);
    return [];
  }

  return data as Provider[];
}

/**
 * Fetch all models from the database
 */
export async function getModels(): Promise<Model[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("llm_models").select("*");

  if (error) {
    console.error("Error fetching models:", error);
    return [];
  }

  return data as Model[];
}

/**
 * Fetch model capabilities from the database
 */
export async function getModelCapabilities(): Promise<ModelCapability[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("llm_capabilities").select("*");

  if (error) {
    console.error("Error fetching model capabilities:", error);
    return [];
  }

  return data as ModelCapability[];
}

/**
 * Fetch model pricing from the database
 */
export async function getModelPricing(): Promise<ModelPricing[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("llm_pricing").select("*");

  if (error) {
    console.error("Error fetching model pricing:", error);
    return [];
  }

  return data as ModelPricing[];
}

/**
 * Get a specific model with all its related details
 */
export async function getModelWithDetails(
  modelId: string,
): Promise<ModelWithDetails | null> {
  const supabase = await createClient();

  // Get the model
  const { data: model, error: modelError } = await supabase
    .from("llm_models")
    .select("*")
    .eq("id", modelId)
    .single();

  if (modelError || !model) {
    console.error("Error fetching model:", modelError);
    return null;
  }

  // Get the provider
  const { data: provider, error: providerError } = await supabase
    .from("provider_types")
    .select("*")
    .eq("id", model.provider_id)
    .single();

  // Get capabilities
  const { data: capabilities, error: capabilitiesError } = await supabase
    .from("llm_capabilities")
    .select("*")
    .eq("model_id", modelId)
    .single();

  // Get pricing
  const { data: pricing, error: pricingError } = await supabase
    .from("llm_pricing")
    .select("*")
    .eq("model_id", modelId)
    .single();

  return {
    ...model,
    provider: providerError ? undefined : provider,
    capabilities: capabilitiesError ? undefined : capabilities,
    pricing: pricingError ? undefined : pricing,
  } as ModelWithDetails;
}

/**
 * Get all models with their related details in a single query
 */
export async function getAllModelsWithDetails(): Promise<ModelWithDetails[]> {
  const supabase = await createClient();

  // Join query to get all models with their related data
  const { data, error } = await supabase.from("llm_models").select(`
      *,
      provider:provider_types(*),
      capabilities:llm_capabilities(*),
      pricing:llm_pricing(*)
    `);

  if (error) {
    console.error("Error fetching models with details:", error);
    return [];
  }

  return data as unknown as ModelWithDetails[];
}

/**
 * More efficient query with RPC if available
 */
export async function getModelsWithDetailsRPC(): Promise<ModelWithDetails[]> {
  const supabase = await createClient();

  // Using a stored procedure if available
  const { data, error } = await supabase.rpc("get_models_with_details");

  if (error) {
    console.error("Error calling get_models_with_details RPC:", error);
    // Fall back to the standard query
    return getAllModelsWithDetails();
  }

  return data as ModelWithDetails[];
}

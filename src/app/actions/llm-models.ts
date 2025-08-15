"use server";

import { createClient as createServerClient } from "@/utils/supabase/server";
import type { Database } from "@/types/supabase";
import { Json } from "@/lib/models/supabase";

/**
 * Get LLM providers from the database
 */
export async function getLLMProviders() {
  const supabase = await createServerClient();

  try {
    const { data, error } = await supabase
      .schema("models")
      .from("providers")
      .select("*")
      .order("name");

    if (error) throw error;
    return { providers: data, error: null };
  } catch (error) {
    console.error("Error fetching LLM providers:", error);
    return { providers: [], error };
  }
}

interface ModelDataItem {
  id: string;
  model_id: string;
  name: string;
  display_name: string;
  litellm_provider: string;
  mode: string;
  max_tokens: number;
  max_input_tokens: number;
  max_output_tokens: number;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  provider_id: string;
  provider_name: string;
  provider_display_name: string;
  icon_url: string;
  is_available: boolean;
  capability_id: string;
  supports_function_calling: boolean;
  supports_system_messages: boolean;
  supports_vision: boolean;
  capability_matrix: any;
  domain_expertise: any;
  input_cost_per_token: number;
  output_cost_per_token: number;
  currency: string;
}

/**
 * Get LLM models with pagination and filtering
 */
export async function getLLMModels({
  page = 1,
  pageSize = 10,
  providers = [],
  searchQuery = "",
  modelMode = null,
  hasFunctionCalling = null,
  hasVision = null,
  hasSystemMessages = null,
  minContextSize = null,
  maxInputCost = null,
  maxOutputCost = null,
  modelIdQuery = null,
}: {
  page?: number;
  pageSize?: number;
  providers?: string[];
  searchQuery?: string;
  modelMode?: string | null;
  hasFunctionCalling?: boolean | null;
  hasVision?: boolean | null;
  hasSystemMessages?: boolean | null;
  minContextSize?: number | null;
  maxInputCost?: number | null;
  maxOutputCost?: number | null;
  modelIdQuery?: string | null;
}) {
  const supabase = await createServerClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  try {
    // Start building WHERE conditions
    const conditions = [];

    // Provider array filtering
    if (providers && providers.length > 0) {
      // Log what providers we're trying to filter by
      console.log("Filtering by providers:", providers);

      // Case-insensitive check for each provider
      // Instead of `p.name IN (...)` which is case-sensitive
      // Build an OR condition for ILIKE matches
      const providerConditions = providers
        .map((p) => {
          return `LOWER(p.name) LIKE LOWER('%${p.replace(/'/g, "''")}%')`;
        })
        .join(" OR ");

      // Only add the condition if we have valid providers
      if (providerConditions) {
        conditions.push(`(${providerConditions})`);
      }
    }

    // Add other filtering conditions with string interpolation
    if (searchQuery) {
      conditions.push(
        `(m.model_id ILIKE '%${searchQuery.replace(/'/g, "''")}%' OR m.display_name ILIKE '%${searchQuery.replace(/'/g, "''")}%')`,
      );
    }
    if (modelIdQuery) {
      conditions.push(
        `m.model_id ILIKE '%${modelIdQuery.replace(/'/g, "''")}%'`,
      );
    }
    if (modelMode) {
      conditions.push(`m.mode = '${modelMode.replace(/'/g, "''")}'`);
    }
    if (hasFunctionCalling !== null) {
      conditions.push(
        `c.supports_function_calling = ${hasFunctionCalling ? "true" : "false"}`,
      );
    }
    if (hasVision !== null) {
      conditions.push(`c.supports_vision = ${hasVision ? "true" : "false"}`);
    }
    if (hasSystemMessages !== null) {
      conditions.push(
        `c.supports_system_messages = ${hasSystemMessages ? "true" : "false"}`,
      );
    }
    if (minContextSize !== null) {
      conditions.push(`m.max_tokens >= ${minContextSize}`);
    }
    if (maxInputCost !== null) {
      conditions.push(`pr.input_cost_per_token <= ${maxInputCost}`);
    }
    if (maxOutputCost !== null) {
      conditions.push(`pr.output_cost_per_token <= ${maxOutputCost}`);
    }

    // Combine all WHERE conditions
    let whereClause =
      conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";

    // Define query
    const query = `
      SELECT m.id, m.model_id, m.name, m.display_name, m.litellm_provider, m.mode, m.max_tokens, m.max_input_tokens, m.max_output_tokens, m.description, m.is_active, m.created_at, m.updated_at, 
             p.id as provider_id, p.name as provider_name, p.display_name as provider_display_name, p.icon_url, p.is_available, 
             c.id as capability_id, c.supports_function_calling, c.supports_system_messages, c.supports_vision, c.capability_matrix, c.domain_expertise, 
             pr.input_cost_per_token, pr.output_cost_per_token, pr.currency
      FROM models.llm_models m
      LEFT JOIN models.providers p ON m.provider_id = p.id
      LEFT JOIN models.llm_capabilities c ON m.id = c.model_id
      LEFT JOIN models.llm_pricing pr ON m.id = pr.model_id
      ${whereClause}
      ORDER BY m.model_id
      LIMIT ${pageSize} OFFSET ${from}
    `;

    // Count query with the same filtering
    const countQuery = `
      SELECT COUNT(*) as count
      FROM models.llm_models m
      LEFT JOIN models.providers p ON m.provider_id = p.id
      LEFT JOIN models.llm_capabilities c ON m.id = c.model_id
      LEFT JOIN models.llm_pricing pr ON m.id = pr.model_id
      ${whereClause}
    `;

    // Execute queries
    const { data, error } = await supabase.rpc("execute_sql", { sql: query });
    const { data: countData, error: countError } = await supabase.rpc(
      "execute_sql",
      { sql: countQuery },
    );

    if (error) throw error;
    if (countError) throw countError;

    // Format data
    const formattedData = (data && Array.isArray(data) ? data : []).map(
      (item: any) => ({
        id: item.id,
        model_id: item.model_id,
        name: item.name,
        display_name: item.display_name,
        litellm_provider: item.litellm_provider,
        mode: item.mode,
        max_tokens: item.max_tokens,
        max_input_tokens: item.max_input_tokens,
        max_output_tokens: item.max_output_tokens,
        description: item.description,
        is_active: item.is_active,
        provider_id: item.provider_id,
        providers: {
          id: item.provider_id,
          name: item.provider_name,
          display_name: item.provider_display_name,
          icon_url: item.icon_url,
          is_available: item.is_available,
        },
        capabilities: {
          id: item.capability_id,
          model_id: item.id,
          supports_function_calling: item.supports_function_calling,
          supports_system_messages: item.supports_system_messages,
          supports_vision: item.supports_vision,
          capability_matrix: item.capability_matrix,
          domain_expertise: item.domain_expertise,
        },
        input_cost_per_token: item.input_cost_per_token,
        output_cost_per_token: item.output_cost_per_token,
        currency: item.currency,
      }),
    );

    // Get count
    let totalCount = 0;
    if (countData && Array.isArray(countData) && countData.length > 0) {
      const countRecord = countData[0] as any;
      totalCount = parseInt(countRecord.count || "0", 10);
    }

    return { models: formattedData, totalCount, error: null };
  } catch (error) {
    console.error("Error fetching LLM models:", error);
    return { models: [], totalCount: 0, error };
  }
}

/**
 * This function is no longer needed since we're fetching everything in one query
 * Keeping it for backward compatibility but it will just return an empty array
 */
export async function getLLMCapabilities(modelIds: string[]) {
  return { capabilities: [], error: null };
}

/**
 * This function is no longer needed since we're fetching everything in one query
 * Keeping it for backward compatibility but it will just return an empty array
 */
export async function getLLMPricing(modelIds: string[]) {
  return { pricing: [], error: null };
}

/**
 * Create a new LLM model with capabilities and pricing
 */
export async function createLLMModel({
  model,
  capabilities,
  pricing,
}: {
  model: Database["models"]["Tables"]["llm_models"]["Insert"];
  capabilities?: any; // Use any for now as we don't have the correct type
  pricing?: Database["models"]["Tables"]["llm_pricing"]["Insert"];
}) {
  const supabase = await createServerClient();

  try {
    // Insert LLM model
    const { data: modelData, error: modelError } = await supabase
      .schema("models")
      .from("llm_models")
      .insert(model)
      .select()
      .single();

    if (modelError) throw modelError;

    const modelId = modelData.model_id;

    // Insert capabilities if provided
    if (capabilities) {
      const { error: capabilitiesError } = await supabase
        .schema("models")
        .from("llm_capabilities")
        .insert({
          ...capabilities,
          model_id: modelId,
        });

      if (capabilitiesError) throw capabilitiesError;
    }

    // Insert pricing if provided
    if (pricing) {
      const { error: pricingError } = await supabase
        .schema("models")
        .from("llm_pricing")
        .insert({
          ...pricing,
          model_id: modelId,
        });

      if (pricingError) throw pricingError;
    }

    return { success: true, model: modelData, error: null };
  } catch (error) {
    console.error("Error creating LLM model:", error);
    return { success: false, model: null, error };
  }
}

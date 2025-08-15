import { getLLMModels, getLLMProviders } from "@/app/actions/llm-models";

// Define types from the component directly since we don't have a central types file
interface LLMProvider {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  type_id: string;
  is_available: boolean | null;
  icon_url: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
  vault_secret_id: string | null;
  logo?: string;
  type?: string;
}

interface LLMModel {
  id: string;
  model_id: string;
  provider_id: string;
  providers?: {
    id: string;
    name: string;
    display_name: string;
    description: string | null;
    is_available: boolean | null;
    icon_url: string | null;
  };
  name: string;
  display_name: string;
  mode: string;
  litellm_provider: string | null;
  max_tokens: number;
  max_input_tokens: number | null;
  max_output_tokens: number | null;
  description: string | null;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

interface LLMCapabilities {
  id: string;
  model_id: string;
  supports_function_calling: boolean | null;
  supports_parallel_function_calling?: boolean | null;
  supports_vision: boolean | null;
  supports_audio_input?: boolean | null;
  supports_audio_output?: boolean | null;
  supports_prompt_caching?: boolean | null;
  supports_response_schema?: boolean | null;
  supports_system_messages?: boolean | null;
  supports_system_message?: boolean | null;
  supports_web_search?: boolean | null;
  supports_tool_choice?: boolean | null;
  capability_matrix: any;
  domain_expertise: any;
  created_at: string | null;
  updated_at: string | null;
}

interface LLMPricing {
  id: string;
  model_id: string;
  input_cost_per_token: number | null;
  output_cost_per_token: number | null;
  currency: string | null;
  created_at: string | null;
  updated_at: string | null;
}

// Combined model data for display
interface ModelWithDetails extends LLMModel {
  capabilities?: {
    id: string;
    model_id: string;
    supports_function_calling: boolean | null;
    supports_system_messages: boolean | null;
    supports_vision: boolean | null;
    capability_matrix: any;
    domain_expertise: any;
  };
  input_cost_per_token?: number | null;
  output_cost_per_token?: number | null;
  currency?: string | null;
}

/**
 * Fetch LLM providers data
 */
export async function fetchLLMProviders() {
  try {
    const { providers, error } = await getLLMProviders();

    if (error) {
      const errorMessage =
        typeof error === "object" && error !== null
          ? JSON.stringify(error)
          : "Unknown error fetching providers";
      throw new Error(errorMessage);
    }

    return { providers, error: null };
  } catch (err) {
    console.error("Error fetching LLM providers:", err);
    let errorMessage = "An unknown error occurred";

    if (err instanceof Error) {
      errorMessage = err.message;
    } else if (typeof err === "object" && err !== null) {
      try {
        errorMessage = JSON.stringify(err);
      } catch (e) {
        errorMessage = "Error object cannot be stringified";
      }
    } else if (typeof err === "string") {
      errorMessage = err;
    }

    return { providers: [], error: errorMessage };
  }
}

/**
 * Fetch LLM models with filtering and pagination (Wrapper Action)
 */
export async function fetchLLMModels({
  page = 1,
  pageSize = 10,
  providers = [],
  searchQuery = "",
  filterBedrock = true,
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
  filterBedrock?: boolean;
  modelMode?: string | null;
  hasFunctionCalling?: boolean | null;
  hasVision?: boolean | null;
  hasSystemMessages?: boolean | null;
  minContextSize?: number | null;
  maxInputCost?: number | null;
  maxOutputCost?: number | null;
  modelIdQuery?: string | null;
}) {
  try {
    // Call the actual data fetching function from llm-models.ts,
    // passing the providers array correctly
    const {
      models: modelsData,
      totalCount,
      error,
    } = await getLLMModels({
      page,
      pageSize,
      providers,
      searchQuery,
      modelMode,
      hasFunctionCalling,
      hasVision,
      hasSystemMessages,
      minContextSize,
      maxInputCost,
      maxOutputCost,
      modelIdQuery,
    });

    if (error) {
      const errorMessage =
        typeof error === "object" && error !== null
          ? JSON.stringify(error)
          : "Unknown error fetching models";
      throw new Error(errorMessage);
    }

    if (!modelsData || modelsData.length === 0) {
      return { models: [], totalCount: 0, error: null };
    }

    // --- Bedrock Filtering Logic ---
    // Decide if this filtering is still needed here or should be done in the DB query
    let filteredModels = modelsData;
    if (
      filterBedrock &&
      (!providers ||
        providers.length === 0 ||
        !providers.some((p) => p?.toLowerCase().includes("bedrock")))
    ) {
      // Filter Bedrock models only if Bedrock is not explicitly selected in the providers list
      filteredModels = modelsData.filter((model) => {
        const providerName = model.providers?.name?.toLowerCase() || "";
        const modelId = model.model_id?.toLowerCase() || "";
        // Keep models that are NOT Bedrock related
        return (
          !providerName.includes("bedrock") && !modelId.includes("bedrock")
        );
      });
    }
    // --- End Bedrock Filtering ---

    return {
      models: filteredModels as unknown as ModelWithDetails[],
      totalCount,
      error: null,
    };
  } catch (err: any) {
    console.error("Error in fetchLLMModels action:", err);
    let errorMessage = "An unknown error occurred";
    if (err instanceof Error) errorMessage = err.message;
    // ... more robust error handling ...
    return { models: [], totalCount: 0, error: errorMessage };
  }
}

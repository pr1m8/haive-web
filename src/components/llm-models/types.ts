// Define types for the LLM data
export interface LLMProvider {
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

export interface LLMModel {
  id: string;
  model_id: string;
  provider_id: string;
  providers?: {
    id: string;
    name: string;
    display_name: string;
    icon_url: string | null;
    is_available: boolean | null;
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

export interface LLMCapabilities {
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

export interface LLMPricing {
  id: string;
  model_id: string;
  input_cost_per_token: number | null;
  output_cost_per_token: number | null;
  currency: string | null;
  created_at: string | null;
  updated_at: string | null;
}

// Combined model data for display
export interface ModelWithDetails extends LLMModel {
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

export interface FilterOptions {
  page: number;
  pageSize: number;
  selectedProviders: string[];
  searchQuery: string;
  modelMode: string | null;
  modelIdQuery: string | null;
  capabilities: {
    hasFunctionCalling: boolean | null;
    hasVision: boolean | null;
    hasSystemMessages: boolean | null;
  };
}

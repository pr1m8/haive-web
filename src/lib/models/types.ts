export type ModelType = "llm" | "embedding";

export interface Provider {
  id: string;
  name: string;
  display_name: string;
  description: string;
  created_at: string;
}

export interface Model {
  id: string;
  provider_id: string;
  model_id: string;
  name: string;
  display_name: string;
  description: string;
  is_active: boolean;
  max_tokens: number;
  max_input_tokens: number;
  max_output_tokens: number;
  mode: string;
  created_at: string;
  updated_at: string;
}

export interface ModelCapability {
  id: string;
  model_id: string;
  supports_function_calling: boolean;
  supports_vision: boolean;
  supports_system_message: boolean;
  capability_matrix: Record<string, boolean>;
  domain_expertise: string[];
  created_at: string;
  updated_at: string;
}

export interface ModelPricing {
  id: string;
  model_id: string;
  input_cost_per_token: number;
  output_cost_per_token: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface ModelWithDetails extends Model {
  provider?: Provider;
  capabilities?: ModelCapability;
  pricing?: ModelPricing;
}

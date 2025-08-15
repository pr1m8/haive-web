// Sample data for models based on the database schema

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

// Sample providers
export const providers: Provider[] = [
  {
    id: "openai",
    name: "openai",
    display_name: "OpenAI",
    description: "API access to OpenAI models like GPT-4, GPT-3.5, and more",
    created_at: "2023-01-01T00:00:00Z",
  },
  {
    id: "anthropic",
    name: "anthropic",
    display_name: "Anthropic",
    description: "API access to Claude models",
    created_at: "2023-01-02T00:00:00Z",
  },
  {
    id: "google",
    name: "google",
    display_name: "Google AI",
    description: "API access to Google Gemini models",
    created_at: "2023-01-03T00:00:00Z",
  },
  {
    id: "mistral",
    name: "mistral",
    display_name: "Mistral AI",
    description: "API access to Mistral large language models",
    created_at: "2023-02-15T00:00:00Z",
  },
];

// Sample models
export const models: Model[] = [
  {
    id: "gpt-4o",
    provider_id: "openai",
    model_id: "gpt-4o",
    name: "gpt-4o",
    display_name: "GPT-4o",
    description: "Most advanced OpenAI model with vision capabilities",
    is_active: true,
    max_tokens: 128000,
    max_input_tokens: 128000,
    max_output_tokens: 4096,
    mode: "chat",
    created_at: "2024-03-15T00:00:00Z",
    updated_at: "2024-03-15T00:00:00Z",
  },
  {
    id: "gpt-4-turbo",
    provider_id: "openai",
    model_id: "gpt-4-turbo",
    name: "gpt-4-turbo",
    display_name: "GPT-4 Turbo",
    description: "Powerful model with reasoning capabilities",
    is_active: true,
    max_tokens: 128000,
    max_input_tokens: 128000,
    max_output_tokens: 4096,
    mode: "chat",
    created_at: "2023-11-10T00:00:00Z",
    updated_at: "2023-11-10T00:00:00Z",
  },
  {
    id: "claude-3-opus",
    provider_id: "anthropic",
    model_id: "claude-3-opus",
    name: "claude-3-opus",
    display_name: "Claude 3 Opus",
    description: "Most advanced Claude model with excellent reasoning",
    is_active: true,
    max_tokens: 200000,
    max_input_tokens: 200000,
    max_output_tokens: 4096,
    mode: "chat",
    created_at: "2024-02-20T00:00:00Z",
    updated_at: "2024-02-20T00:00:00Z",
  },
  {
    id: "gemini-pro",
    provider_id: "google",
    model_id: "gemini-pro",
    name: "gemini-pro",
    display_name: "Gemini Pro",
    description:
      "Versatile Google AI model with strong multi-modal capabilities",
    is_active: true,
    max_tokens: 32768,
    max_input_tokens: 30720,
    max_output_tokens: 2048,
    mode: "chat",
    created_at: "2023-12-05T00:00:00Z",
    updated_at: "2023-12-05T00:00:00Z",
  },
  {
    id: "mistral-large",
    provider_id: "mistral",
    model_id: "mistral-large",
    name: "mistral-large",
    display_name: "Mistral Large",
    description: "High performance language model with excellent reasoning",
    is_active: true,
    max_tokens: 32768,
    max_input_tokens: 30720,
    max_output_tokens: 2048,
    mode: "chat",
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
  },
];

// Sample model capabilities
export const modelCapabilities: ModelCapability[] = [
  {
    id: "cap-gpt-4o",
    model_id: "gpt-4o",
    supports_function_calling: true,
    supports_vision: true,
    supports_system_message: true,
    capability_matrix: {
      tool_use: true,
      code_generation: true,
      reasoning: true,
      creative_writing: true,
    },
    domain_expertise: ["general", "code", "math", "science"],
    created_at: "2024-03-15T00:00:00Z",
    updated_at: "2024-03-15T00:00:00Z",
  },
  {
    id: "cap-gpt-4-turbo",
    model_id: "gpt-4-turbo",
    supports_function_calling: true,
    supports_vision: true,
    supports_system_message: true,
    capability_matrix: {
      tool_use: true,
      code_generation: true,
      reasoning: true,
      creative_writing: true,
    },
    domain_expertise: ["general", "code", "math", "science"],
    created_at: "2023-11-10T00:00:00Z",
    updated_at: "2023-11-10T00:00:00Z",
  },
  {
    id: "cap-claude-3-opus",
    model_id: "claude-3-opus",
    supports_function_calling: true,
    supports_vision: true,
    supports_system_message: true,
    capability_matrix: {
      tool_use: true,
      code_generation: true,
      reasoning: true,
      creative_writing: true,
    },
    domain_expertise: ["general", "reasoning", "writing", "analysis"],
    created_at: "2024-02-20T00:00:00Z",
    updated_at: "2024-02-20T00:00:00Z",
  },
  {
    id: "cap-gemini-pro",
    model_id: "gemini-pro",
    supports_function_calling: true,
    supports_vision: true,
    supports_system_message: false,
    capability_matrix: {
      tool_use: true,
      code_generation: true,
      reasoning: true,
      creative_writing: true,
    },
    domain_expertise: ["general", "multimodal", "code"],
    created_at: "2023-12-05T00:00:00Z",
    updated_at: "2023-12-05T00:00:00Z",
  },
  {
    id: "cap-mistral-large",
    model_id: "mistral-large",
    supports_function_calling: true,
    supports_vision: false,
    supports_system_message: true,
    capability_matrix: {
      tool_use: true,
      code_generation: true,
      reasoning: true,
      creative_writing: true,
    },
    domain_expertise: ["general", "reasoning", "code"],
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
  },
];

// Sample model pricing
export const modelPricing: ModelPricing[] = [
  {
    id: "price-gpt-4o",
    model_id: "gpt-4o",
    input_cost_per_token: 0.000005,
    output_cost_per_token: 0.000015,
    currency: "USD",
    created_at: "2024-03-15T00:00:00Z",
    updated_at: "2024-03-15T00:00:00Z",
  },
  {
    id: "price-gpt-4-turbo",
    model_id: "gpt-4-turbo",
    input_cost_per_token: 0.00001,
    output_cost_per_token: 0.00003,
    currency: "USD",
    created_at: "2023-11-10T00:00:00Z",
    updated_at: "2023-11-10T00:00:00Z",
  },
  {
    id: "price-claude-3-opus",
    model_id: "claude-3-opus",
    input_cost_per_token: 0.000015,
    output_cost_per_token: 0.000075,
    currency: "USD",
    created_at: "2024-02-20T00:00:00Z",
    updated_at: "2024-02-20T00:00:00Z",
  },
  {
    id: "price-gemini-pro",
    model_id: "gemini-pro",
    input_cost_per_token: 0.000005,
    output_cost_per_token: 0.000015,
    currency: "USD",
    created_at: "2023-12-05T00:00:00Z",
    updated_at: "2023-12-05T00:00:00Z",
  },
  {
    id: "price-mistral-large",
    model_id: "mistral-large",
    input_cost_per_token: 0.000008,
    output_cost_per_token: 0.000024,
    currency: "USD",
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
  },
];

// Helper function to get provider name for a model
export function getProviderForModel(modelId: string): Provider | undefined {
  const model = models.find((m) => m.id === modelId);
  if (!model) return undefined;

  return providers.find((p) => p.id === model.provider_id);
}

// Helper function to get capabilities for a model
export function getCapabilitiesForModel(
  modelId: string,
): ModelCapability | undefined {
  return modelCapabilities.find((cap) => cap.model_id === modelId);
}

// Helper function to get pricing for a model
export function getPricingForModel(modelId: string): ModelPricing | undefined {
  return modelPricing.find((price) => price.model_id === modelId);
}

// Helper function to get combined model data
export function getModelWithDetails(modelId: string) {
  const model = models.find((m) => m.id === modelId);
  if (!model) return undefined;

  const provider = getProviderForModel(modelId);
  const capabilities = getCapabilitiesForModel(modelId);
  const pricing = getPricingForModel(modelId);

  return {
    ...model,
    provider,
    capabilities,
    pricing,
  };
}

// Get all models with their details
export function getAllModelsWithDetails() {
  return models.map((model) => ({
    ...model,
    provider: getProviderForModel(model.id),
    capabilities: getCapabilitiesForModel(model.id),
    pricing: getPricingForModel(model.id),
  }));
}

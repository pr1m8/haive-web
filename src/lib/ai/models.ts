// Define extended Model interface with metadata
export interface Model {
  id: string;
  provider: string;
  label: string;
  apiIdentifier: string;
  description: string;
  logoUrl: string;
  isActive: boolean;
  isOpenSource: boolean;
  metadata: {
    supportsMultimodalInput: boolean;
    supportsToolCalling: boolean;
    maxContextLength: number; // tokens
    tokenCost: {
      input: number; // cost per token (e.g., $0.001)
      output: number;
    };
  };
}

// Predefined models with metadata
export const models: Array<Model> = [
  // OpenAI Models
  {
    id: "gpt-4o",
    provider: "openai",
    label: "GPT-4o",
    apiIdentifier: "gpt-4o",
    description: "OpenAI GPT-4 optimized for complex, multi-step tasks.",
    logoUrl: "/logos/openai-logo.png",
    isActive: true,
    isOpenSource: false,
    metadata: {
      supportsMultimodalInput: true,
      supportsToolCalling: true,
      maxContextLength: 8000,
      tokenCost: {
        input: 0.0015,
        output: 0.002,
      },
    },
  },
  {
    id: "gpt-4o-mini",
    provider: "openai",
    label: "GPT-4o Mini",
    apiIdentifier: "gpt-4o-mini",
    description: "Small model optimized for faster, lightweight tasks.",
    logoUrl: "/logos/openai-logo.png",
    isActive: true,
    isOpenSource: false,
    metadata: {
      supportsMultimodalInput: false,
      supportsToolCalling: false,
      maxContextLength: 4000,
      tokenCost: {
        input: 0.001,
        output: 0.0015,
      },
    },
  },
  // Anthropic Models
  {
    id: "claude-v1",
    provider: "anthropic",
    label: "Claude v1",
    apiIdentifier: "claude-v1",
    description: "Anthropic Claude for general-purpose natural language tasks.",
    logoUrl: "/logos/anthropic-logo.png",
    isActive: true,
    isOpenSource: false,
    metadata: {
      supportsMultimodalInput: false,
      supportsToolCalling: true,
      maxContextLength: 9000,
      tokenCost: {
        input: 0.001,
        output: 0.0015,
      },
    },
  },
  {
    id: "claude-v2",
    provider: "anthropic",
    label: "Claude v2",
    apiIdentifier: "claude-v2",
    description: "Anthropic Claude optimized for high-context conversations.",
    logoUrl: "/logos/anthropic-logo.png",
    isActive: false,
    isOpenSource: false,
    metadata: {
      supportsMultimodalInput: true,
      supportsToolCalling: true,
      maxContextLength: 12000,
      tokenCost: {
        input: 0.002,
        output: 0.0025,
      },
    },
  },
  // Cohere Models
  {
    id: "cohere-command-xlarge",
    provider: "cohere",
    label: "Cohere Command XL",
    apiIdentifier: "command-xlarge",
    description: "Cohere model optimized for long-form content generation.",
    logoUrl: "/logos/cohere-logo.png",
    isActive: true,
    isOpenSource: false,
    metadata: {
      supportsMultimodalInput: false,
      supportsToolCalling: false,
      maxContextLength: 4096,
      tokenCost: {
        input: 0.0005,
        output: 0.0007,
      },
    },
  },
  // Hugging Face Models
  {
    id: "bloomz-7b1",
    provider: "huggingface",
    label: "BLOOMZ-7B1",
    apiIdentifier: "bloomz-7b1",
    description: "Multilingual language model from Hugging Face.",
    logoUrl: "/logos/huggingface-logo.png",
    isActive: true,
    isOpenSource: true,
    metadata: {
      supportsMultimodalInput: true,
      supportsToolCalling: false,
      maxContextLength: 2048,
      tokenCost: {
        input: 0, // Free or custom pricing
        output: 0,
      },
    },
  },
];

export const DEFAULT_MODEL_NAME = "gpt-4o";

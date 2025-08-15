import React from "react";
import {
  fetchLLMProviders,
  fetchLLMModels,
} from "@/app/actions/llm-table-actions";
import { ModelWithDetails, LLMProvider } from "./types";

// Import provider icons from LobeHub
import Anthropic from "@lobehub/icons/es/Anthropic";
import Azure from "@lobehub/icons/es/Azure";
import Claude from "@lobehub/icons/es/Claude";
import Cohere from "@lobehub/icons/es/Cohere";
import DeepSeek from "@lobehub/icons/es/DeepSeek";
import Gemini from "@lobehub/icons/es/Gemini";
import Google from "@lobehub/icons/es/Google";
import Grok from "@lobehub/icons/es/Grok";
import HuggingFace from "@lobehub/icons/es/HuggingFace";
import LlamaIndex from "@lobehub/icons/es/LlamaIndex";
import Meta from "@lobehub/icons/es/Meta";
import Microsoft from "@lobehub/icons/es/Microsoft";
import Mistral from "@lobehub/icons/es/Mistral";
import Ollama from "@lobehub/icons/es/Ollama";
import OpenAI from "@lobehub/icons/es/OpenAI";
import Perplexity from "@lobehub/icons/es/Perplexity";
import Together from "@lobehub/icons/es/Together";

// Provider categories/types
export const ProviderTypes = {
  MAJOR: ["openai", "anthropic", "google", "microsoft", "meta"],
  SPECIALIZED: ["cohere", "mistral", "deepseek", "perplexity"],
  OPEN_SOURCE: ["ollama", "together", "huggingface"],
  OTHER: ["azure", "grok", "claude", "gemini", "llama"],
};

// Default filter values
export const DEFAULT_PROVIDERS = [
  "anthropic",
  "openai",
  "azure",
  "gemini",
  "deepseek",
  "cohere",
  "mistral",
  "mistralai",
];

export const DEFAULT_MODEL_MODE = "chat";

// Provider icon mapping
export const ProviderIcons: Record<string, React.ComponentType<any>> = {
  openai: OpenAI,
  anthropic: Anthropic,
  claude: Claude,
  google: Gemini,
  gemini: Gemini,
  azure: Azure,
  microsoft: Microsoft,
  deepseek: DeepSeek,
  cohere: Cohere,
  mistral: Mistral,
  meta: Meta,
  llama: LlamaIndex,
  ollama: Ollama,
  huggingface: HuggingFace,
  perplexity: Perplexity,
  together: Together,
  grok: Grok,
};

// Helper to get the provider icon component
export const getProviderIcon = (providerName: string | undefined | null) => {
  if (!providerName) return null;
  const normalizedName = providerName.toLowerCase();
  for (const [key, Icon] of Object.entries(ProviderIcons)) {
    if (normalizedName.includes(key)) {
      return <Icon className="h-4 w-4 mr-2 flex-shrink-0" />;
    }
  }
  return null;
};

// Get provider type function
export const getProviderType = (providerName: string): string => {
  const normalizedName = providerName.toLowerCase();

  for (const [type, providers] of Object.entries(ProviderTypes)) {
    if (providers.some((p) => normalizedName.includes(p))) {
      return type;
    }
  }

  return "OTHER";
};

// Format functions
export const formatCost = (cost: number | null | undefined) => {
  if (cost === undefined || cost === null) return "N/A";
  if (cost === 0) return "$0.000/1K";
  return `$${(cost * 1000).toFixed(3)}/1K`;
};

// Function to fetch data
export const fetchLLMData = async (
  filters: {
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
  },
  setData: {
    setLoading: (loading: boolean) => void;
    setModels: (models: ModelWithDetails[]) => void;
    setTotalModels: (count: number) => void;
    setError: (error: string | null) => void;
    setProviders?: (providers: LLMProvider[]) => void;
  },
) => {
  setData.setLoading(true);
  setData.setError(null);

  try {
    // Fetch providers only if the setter is provided
    if (setData.setProviders) {
      const { providers: providersData, error: providersError } =
        await fetchLLMProviders();
      if (providersError)
        throw new Error(`Provider fetch error: ${providersError}`);
      setData.setProviders(providersData || []);
    }

    // Pass the selectedProviders array directly to the backend action
    const { models, totalCount, error } = await fetchLLMModels({
      page: filters.page,
      pageSize: filters.pageSize,
      providers: filters.selectedProviders,
      searchQuery: filters.searchQuery,
      modelMode: filters.modelMode,
      modelIdQuery: filters.modelIdQuery,
      hasFunctionCalling: filters.capabilities.hasFunctionCalling,
      hasVision: filters.capabilities.hasVision,
      hasSystemMessages: filters.capabilities.hasSystemMessages,
    });

    if (error) {
      throw new Error(
        typeof error === "string" ? error : JSON.stringify(error),
      );
    }

    setData.setModels(models || []);
    setData.setTotalModels(totalCount || 0);
  } catch (err: any) {
    console.error("Error fetching LLM data:", err);
    setData.setError(
      err.message || "An unknown error occurred while fetching models.",
    );
    setData.setModels([]); // Clear models on error
    setData.setTotalModels(0);
  } finally {
    setData.setLoading(false);
  }
};

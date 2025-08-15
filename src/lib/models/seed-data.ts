import { createClient } from "@/utils/supabase/client";

export async function seedModelsIfEmpty() {
  const supabase = createClient();

  // Check if we already have models
  const { count, error: countError } = await supabase
    .from("llm_models")
    .select("*", { count: "exact", head: true });

  if (countError) {
    console.error("Error checking models:", countError);
    return;
  }

  // If we already have models, don't seed
  if (count && count > 0) {
    return;
  }

  // Sample providers to seed if needed
  const sampleProviders = [
    {
      id: "openai",
      name: "OpenAI",
      display_name: "OpenAI",
      description: "Provider of GPT models",
      is_active: true,
    },
    {
      id: "anthropic",
      name: "Anthropic",
      display_name: "Anthropic",
      description: "Provider of Claude models",
      is_active: true,
    },
  ];

  // Sample models to seed
  const sampleModels = [
    {
      name: "gpt-4",
      display_name: "GPT-4",
      provider_id: "openai",
      mode: "chat",
      max_tokens: 8192,
      max_input_tokens: 4096,
      max_output_tokens: 4096,
      description: "OpenAI's most capable model",
      is_active: true,
    },
    {
      name: "gpt-3.5-turbo",
      display_name: "GPT-3.5 Turbo",
      provider_id: "openai",
      mode: "chat",
      max_tokens: 4096,
      max_input_tokens: 3072,
      max_output_tokens: 1024,
      description: "OpenAI's efficient model",
      is_active: true,
    },
    {
      name: "claude-3-opus",
      display_name: "Claude 3 Opus",
      provider_id: "anthropic",
      mode: "chat",
      max_tokens: 32768,
      max_input_tokens: 24576,
      max_output_tokens: 8192,
      description: "Anthropic's most powerful model",
      is_active: true,
    },
  ];

  try {
    // Check if providers exist first
    const { count: providerCount } = await supabase
      .from("provider_types")
      .select("*", { count: "exact", head: true });

    // Insert providers if needed
    if (!providerCount || providerCount === 0) {
      const { error: providerError } = await supabase
        .from("provider_types")
        .insert(sampleProviders);

      if (providerError) {
        console.error("Error seeding providers:", providerError);
        return;
      }
    }

    // Insert models
    const { error: modelError } = await supabase
      .from("llm_models")
      .insert(sampleModels);

    if (modelError) {
      console.error("Error seeding models:", modelError);
    }
  } catch (error) {
    console.error("Error during seeding:", error);
  }
}

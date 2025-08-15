import type { GenerateTextOptions } from "ai";

export async function generateText(options: GenerateTextOptions): Promise<{ text: string }> {
  const { model, system, prompt, temperature = 0.7, maxTokens } = options;
  
  const response = await model.complete({
    prompt,
    system,
    temperature,
    maxTokens,
  });
  
  return { text: response.content };
} 
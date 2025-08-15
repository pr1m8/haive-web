"use client";

import { useState, useEffect } from "react";
import { Button } from "@haive/ui"
import { Textarea } from "@haive/ui"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import { Loader2 } from "lucide-react";
import { getModels, type LLMModel } from "@/app/actions/models";

export function ModelApiTester() {
  const [models, setModels] = useState<LLMModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchModels() {
      setLoading(true);
      setError(null);

      try {
        const { models: fetchedModels, error } = await getModels();

        if (error) {
          setError("Failed to load models. Please try again.");
          console.error("API error:", error);
          return;
        }

        console.log("Fetched models:", fetchedModels);

        if (fetchedModels && fetchedModels.length > 0) {
          setModels(fetchedModels);
          setSelectedModel(fetchedModels[0].id);
        } else {
          setError("No active models found");
        }
      } catch (err) {
        console.error("Error in fetchModels:", err);
        setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchModels();
  }, []);

  const handleClear = () => {
    setPrompt("");
    setResponse("");
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || !selectedModel) return;

    setIsGenerating(true);
    setResponse("");
    setError(null);

    try {
      // This would be the actual API call to generate text
      // You would replace this with your actual generation endpoint
      const selectedModelData = models.find((m) => m.id === selectedModel);

      // Simulate response for now
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setResponse(`Response using ${selectedModelData?.display_name || "unknown model"}:
      
${prompt.length > 30 ? prompt.substring(0, 30) + "..." : prompt}

This is a simulated response from the model. In a production environment, this would call your actual LLM API endpoint with the proper provider credentials.`);
    } catch (error) {
      console.error("Error generating response:", error);
      setError("Failed to generate response");
      setResponse("Error generating response. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Model API Tester</CardTitle>
          <CardDescription>
            Test different language models with your prompts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 bg-destructive/15 text-destructive rounded-md text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-2 block">
              Select Model
            </label>
            <Select
              value={selectedModel}
              onValueChange={setSelectedModel}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={loading ? "Loading models..." : "Select a model"}
                />
              </SelectTrigger>
              <SelectContent>
                {models.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.display_name} ({model.provider?.display_name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Prompt</label>
            <Textarea
              placeholder="Enter your prompt here..."
              className="min-h-32"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handleClear}>
            Clear
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim() || !selectedModel}
          >
            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isGenerating ? "Generating..." : "Generate"}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Response</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-md p-4 min-h-32 whitespace-pre-wrap">
            {response || "Response will appear here..."}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

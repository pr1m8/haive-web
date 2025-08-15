import React, { useState } from "react";
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@haive/ui"
import { XIcon, SendIcon, RotateCw } from "lucide-react";
import { Textarea } from "@haive/ui"
import { ModelWithDetails } from "./types";
import { getProviderIcon } from "./utils";

interface PromptInterfaceProps {
  model: ModelWithDetails;
  onClose: () => void;
}

export function PromptInterface({ model, onClose }: PromptInterfaceProps) {
  const [prompt, setPrompt] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [response, setResponse] = useState("");

  // Handle prompt submission
  const handleSubmitPrompt = async () => {
    if (!prompt.trim()) return;

    setIsExecuting(true);
    setResponse("");

    try {
      // Placeholder for actual execution logic
      // In a real implementation, this would call an API endpoint
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate API call

      // Generate fake response
      const modelName = model.display_name || model.model_id;
      setResponse(
        `Response from ${modelName}:\n\nThis is a simulated response to your prompt. In a production environment, this would connect to the actual model API endpoint and return real results.\n\nYour prompt was: "${prompt}"`,
      );
    } catch (error) {
      console.error("Error executing prompt:", error);
      setResponse("An error occurred while processing your request.");
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <Card className="bg-[#0f1729] text-white border-0 shadow-md overflow-hidden">
      <CardHeader className="pb-2 border-b border-gray-800">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              {getProviderIcon(model.providers?.name)}
              <span>{model.display_name || model.model_id}</span>
              <Badge
                variant="outline"
                className={`capitalize ml-2 px-2 py-0 text-xs ${
                  model.mode === "chat"
                    ? "bg-blue-900/60 text-blue-300"
                    : "bg-gray-700/50 text-gray-300"
                }`}
              >
                {model.mode || "unknown"}
              </Badge>
            </CardTitle>
            <CardDescription className="text-gray-400 mt-1">
              {model.description || `Test this model with a prompt`}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <XIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {/* Prompt Input */}
        <div className="space-y-2">
          <div className="font-medium text-sm text-gray-300">Prompt</div>
          <div className="relative">
            <Textarea
              placeholder="Enter your prompt here..."
              className="min-h-32 bg-gray-900/70 border-gray-700 text-white placeholder:text-gray-500 resize-y"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isExecuting}
            />
            <Button
              className="absolute bottom-2 right-2 h-8 w-8 p-0 rounded-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={!prompt.trim() || isExecuting}
              onClick={handleSubmitPrompt}
            >
              {isExecuting ? (
                <RotateCw className="h-4 w-4 animate-spin" />
              ) : (
                <SendIcon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Response Area - Only shows when there is a response */}
        {response && (
          <div className="space-y-2">
            <div className="font-medium text-sm text-gray-300">Response</div>
            <div className="bg-gray-800/60 border border-gray-700/80 rounded-md p-4 whitespace-pre-wrap text-gray-200 min-h-32">
              {response}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

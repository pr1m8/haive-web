"use client";

import { useState, useEffect } from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@haive/ui"
import { Label } from "@haive/ui"
import { SendIcon, Plus, Trash2, Code } from "lucide-react";
import { Slider } from "@haive/ui"
import { Switch } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"

type RequestFormProps = {
  baseUrl: string;
  onBaseUrlChange: (url: string) => void;
  onSendRequest: (method: string, endpoint: string, body: string) => void;
  initialMethod?: string;
  initialEndpoint?: string;
  initialBody?: string;
  loading?: boolean;
};

// LLM Tools interface
interface LLMTool {
  name: string;
  description: string;
  result?: string;
}

// LLM Request interface
interface LLMRequest {
  model: string;
  provider: string;
  system_prompt: string;
  temperature: number;
  tools: LLMTool[];
  max_tokens?: number;
  user_prompt?: string; // For UI only, not sent to API
  stream?: boolean;
  messages?: {role: string, content: string}[];
}

// Define keys for the AI_MODELS object to enable type checking
type ModelProvider = 'azure' | 'anthropic' | 'gemini' | 'deepseek' | 'mistralai' | 'openai' | 'local';

// AI Models organized by provider
const AI_MODELS: Record<ModelProvider, string[]> = {
  "azure": [
    "GPT-4 Turbo",
    "gpt-35-turbo",
    "gpt-35-turbo-16k",
    "gpt-4-32k",
    "gpt-4o",
  ],
  "anthropic": [
    "claude-3-7-sonnet-20250219",
    "claude-3-5-sonnet-20241022",
    "claude-3-5-haiku-20241022",
    "claude-3-5-sonnet-20240620",
    "claude-3-haiku-20240307",
    "claude-3-opus-20240229",
    "claude-3-sonnet-20240229",
    "claude-2.1",
    "claude-2.0"
  ],
  "gemini": [
    "gemini-pro",
    "gemini-pro-vision",
    "gemini-1.5-pro"
  ],
  "deepseek": [
    "deepseek-chat",
    "deepseek-reasoner",
    "deepseek-coder"
  ],
  "mistralai": [
    "mistral-large-latest",
    "mistral-small-latest",
  ],
  "openai": [
    "gpt-4-0125-preview",
    "gpt-4-turbo-preview",
    "gpt-4-1106-preview",
    "gpt-4",
    "gpt-3.5-turbo"
  ],
  "local": [
    "local-model"
  ]
};

export function RequestForm({
  baseUrl,
  onBaseUrlChange,
  onSendRequest,
  initialMethod = "GET",
  initialEndpoint = "",
  initialBody = "",
  loading = false,
}: RequestFormProps) {
  const [methods] = useState(["GET", "POST", "PUT", "DELETE", "PATCH"]);
  const [method, setMethod] = useState(initialMethod);
  const [endpoint, setEndpoint] = useState(initialEndpoint);
  const [requestBody, setRequestBody] = useState(initialBody);
  const [editMode, setEditMode] = useState<"form" | "json">("form");
  
  // LLM-specific form state
  const [isLLMEndpoint, setIsLLMEndpoint] = useState(false);
  const [llmRequest, setLLMRequest] = useState<LLMRequest>({
    model: "GPT-4 Turbo",
    provider: "azure",
    system_prompt: "You are a helpful assistant specializing in technical explanations.",
    temperature: 0.7,
    tools: [],
    max_tokens: 1024,
    user_prompt: "",
    stream: false
  });

  // Provider options based on the AI_MODELS keys
  const providerOptions = Object.keys(AI_MODELS);

  // Update local state when props change
  useEffect(() => {
    setMethod(initialMethod);
  }, [initialMethod]);
  
  useEffect(() => {
    setEndpoint(initialEndpoint);
    
    // Check if this is the LLM endpoint
    const isLLM = initialEndpoint.includes('/api/llm/generate');
    setIsLLMEndpoint(isLLM);
    
    // If it's the LLM endpoint, try to parse initial body
    if (isLLM && initialBody) {
      try {
        const parsedBody = JSON.parse(initialBody);
        setLLMRequest(prev => ({
          ...prev,
          ...parsedBody,
          tools: parsedBody.tools || [],
          user_prompt: parsedBody.user_prompt || ""
        }));
      } catch (e) {
        // If it fails to parse, just use defaults
        console.log("Failed to parse LLM request body", e);
      }
    }
  }, [initialEndpoint, initialBody]);
  
  useEffect(() => {
    if (!isLLMEndpoint) {
      setRequestBody(initialBody);
    }
  }, [initialBody, isLLMEndpoint]);

  // Update request body when LLM form changes, but only in form mode
  useEffect(() => {
    if (isLLMEndpoint && editMode === "form") {
      // Create a copy of the LLM request for formatting
      const requestData = {...llmRequest};
      
      // Add messages if needed (keeping everything in the body)
      if (requestData.user_prompt && requestData.user_prompt.trim() !== '') {
        requestData.messages = [
          { role: "system", content: requestData.system_prompt },
          { role: "user", content: requestData.user_prompt }
        ];
      }
      
      // Use JSON.stringify with null and 2 for consistent formatting
      const formattedJson = JSON.stringify(requestData, null, 2);
      setRequestBody(formattedJson);
    }
  }, [isLLMEndpoint, llmRequest, editMode]);

  // Try to parse edited JSON when in JSON mode
  const handleJsonEdit = (newValue: string) => {
    setRequestBody(newValue);
    
    if (editMode === "json" && isLLMEndpoint) {
      try {
        const parsed = JSON.parse(newValue);
        // Update form state without triggering the form->json effect
        const prevEditMode = editMode;
        setEditMode("form");
        setLLMRequest(prev => ({
          ...prev,
          ...parsed,
          tools: parsed.tools || prev.tools,
          user_prompt: parsed.user_prompt || prev.user_prompt || ""
        }));
        setEditMode(prevEditMode);
      } catch (e) {
        // It's ok if it doesn't parse - user might be in the middle of editing
      }
    }
  };

  // Make sure the model is valid for the provider when provider changes
  useEffect(() => {
    // When provider changes, check if current model is valid for the provider
    if (llmRequest.provider && AI_MODELS[llmRequest.provider as ModelProvider]) {
      const modelsForProvider = AI_MODELS[llmRequest.provider as ModelProvider];
      if (!modelsForProvider.includes(llmRequest.model)) {
        // If current model is not valid for this provider, select the first model
        updateLLMRequest('model', modelsForProvider[0]);
      }
    }
  }, [llmRequest.provider]);

  // Function to update LLM request state
  const updateLLMRequest = (field: keyof LLMRequest, value: any) => {
    setLLMRequest(prev => ({ ...prev, [field]: value }));
  };

  // Function to add a new empty tool
  const addTool = () => {
    setLLMRequest(prev => ({
      ...prev,
      tools: [...prev.tools, { name: "", description: "", result: "" }]
    }));
  };

  // Function to update a specific tool
  const updateTool = (index: number, field: keyof LLMTool, value: string) => {
    setLLMRequest(prev => {
      const updatedTools = [...prev.tools];
      updatedTools[index] = { ...updatedTools[index], [field]: value };
      return { ...prev, tools: updatedTools };
    });
  };

  // Function to remove a tool
  const removeTool = (index: number) => {
    setLLMRequest(prev => {
      const updatedTools = [...prev.tools];
      updatedTools.splice(index, 1);
      return { ...prev, tools: updatedTools };
    });
  };

  // Get models for the selected provider
  const getModelsForProvider = (provider: string) => {
    return AI_MODELS[provider as ModelProvider] || [];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendRequest(method, endpoint, requestBody);
  };

  return (
    <Card className="bg-gray-900 border-gray-800 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-gray-100">
          <span className="text-blue-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.9099 11.1199C20.9864 11.4294 21.0237 11.7487 21.0199 12.0699C21.0199 16.0699 16.9999 19.3599 11.9999 19.3599C10.9312 19.3604 9.87068 19.1847 8.85992 18.8399"></path><path d="M6.88989 18.0299C4.49989 16.8099 3.10986 14.5499 3.10986 12.0699C3.10986 8.0999 7.13989 4.7999 12.1099 4.7999C14.0799 4.7999 15.8898 5.3799 17.3398 6.3499"></path><path d="M12.5 7.96997V12.05L15.4599 13.26"></path><path d="M3 3L21 21"></path></svg>
          </span>
          Request
        </CardTitle>
        <CardDescription className="text-gray-400">Configure your API request</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="flex gap-4">
            <div className="w-1/3">
              <Label htmlFor="baseUrl" className="text-gray-300">Base URL</Label>
              <Input
                id="baseUrl"
                value={baseUrl}
                onChange={(e) => onBaseUrlChange(e.target.value)}
                placeholder="http://192.168.2.13:8000"
                className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
              />
            </div>
            <div className="w-1/6">
              <Label htmlFor="method" className="text-gray-300">Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger id="method" className="bg-gray-800 border-gray-700 text-gray-200">
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-gray-200">
                  {methods.map((m) => (
                    <SelectItem key={m} value={m} className="focus:bg-gray-700 focus:text-gray-200">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="endpoint" className="text-gray-300">Endpoint</Label>
              <Input
                id="endpoint"
                value={endpoint}
                onChange={(e) => {
                  setEndpoint(e.target.value);
                  setIsLLMEndpoint(e.target.value.includes('/api/llm/generate'));
                }}
                placeholder="/api/endpoint"
                className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
              />
            </div>
          </div>

          {method !== "GET" && !isLLMEndpoint && (
            <div>
              <Label htmlFor="requestBody" className="text-gray-300">Request Body (JSON)</Label>
              <Textarea
                id="requestBody"
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                className="font-mono text-xs bg-gray-800 border-gray-700 text-gray-200 min-h-[200px]"
                placeholder='{"key": "value"}'
              />
            </div>
          )}

          {method !== "GET" && isLLMEndpoint && (
            <div className="space-y-6 border rounded-md p-4 bg-muted/20">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-medium text-gray-100">LLM Request Builder</h3>
                <Tabs value={editMode} onValueChange={(v) => setEditMode(v as "form" | "json")}>
                  <TabsList className="grid grid-cols-2 w-[200px]">
                    <TabsTrigger value="form">Form</TabsTrigger>
                    <TabsTrigger value="json">JSON</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              
              <div className="bg-blue-50 text-blue-800 rounded-md px-3 py-2 mb-4 text-sm flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
                Your authentication token will be automatically included in the request headers.
              </div>
              
              {editMode === "form" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="llm-provider" className="text-gray-300">Provider</Label>
                      <Select 
                        value={llmRequest.provider} 
                        onValueChange={(value) => updateLLMRequest('provider', value)}
                      >
                        <SelectTrigger id="llm-provider" className="bg-gray-800 border-gray-700 text-gray-200">
                          <SelectValue placeholder="Select provider" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-gray-200">
                          {providerOptions.map((provider) => (
                            <SelectItem key={provider} value={provider}>
                              {provider}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="llm-model" className="text-gray-300">Model</Label>
                      <Select 
                        value={llmRequest.model} 
                        onValueChange={(value) => updateLLMRequest('model', value)}
                      >
                        <SelectTrigger id="llm-model" className="bg-gray-800 border-gray-700 text-gray-200">
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-gray-200">
                          {getModelsForProvider(llmRequest.provider).map((model: string) => (
                            <SelectItem key={model} value={model}>
                              {model}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="llm-system-prompt" className="text-gray-300">System Prompt</Label>
                    <Textarea
                      id="llm-system-prompt"
                      value={llmRequest.system_prompt}
                      onChange={(e) => updateLLMRequest('system_prompt', e.target.value)}
                      placeholder="You are a helpful assistant..."
                      className="min-h-[100px] bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="llm-user-prompt" className="text-gray-300">User Query/Prompt</Label>
                    <div className="text-xs text-muted-foreground mb-1">
                      This will be sent as the <span className="font-mono">?query=</span> URL parameter and removed from the request body
                    </div>
                    <Textarea
                      id="llm-user-prompt"
                      value={llmRequest.user_prompt || ""}
                      onChange={(e) => updateLLMRequest('user_prompt', e.target.value)}
                      placeholder="What would you like to ask?"
                      className="min-h-[80px] bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="llm-temperature" className="text-gray-300">Temperature: {llmRequest.temperature}</Label>
                      <Slider
                        id="llm-temperature"
                        min={0}
                        max={2}
                        step={0.1}
                        value={[llmRequest.temperature]}
                        onValueChange={(value) => updateLLMRequest('temperature', value[0])}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="llm-max-tokens" className="text-gray-300">Max Tokens: {llmRequest.max_tokens}</Label>
                      <Slider
                        id="llm-max-tokens"
                        min={256}
                        max={8192}
                        step={256}
                        value={[llmRequest.max_tokens || 1024]}
                        onValueChange={(value) => updateLLMRequest('max_tokens', value[0])}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={llmRequest.stream || false}
                      onCheckedChange={(checked) => updateLLMRequest('stream', checked)}
                      id="llm-stream"
                    />
                    <Label htmlFor="llm-stream" className="text-gray-300">Stream response</Label>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">Tools</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addTool}>
                        <Plus className="w-4 h-4 mr-1" /> Add Tool
                      </Button>
                    </div>
                    
                    {llmRequest.tools.map((tool, index) => (
                      <div key={index} className="border rounded-md p-3 space-y-3 bg-card">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-medium text-gray-100">Tool {index + 1}</h4>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={() => removeTool(index)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                        
                        <div>
                          <Label htmlFor={`tool-${index}-name`} className="text-gray-300">Name</Label>
                          <Input
                            id={`tool-${index}-name`}
                            value={tool.name}
                            onChange={(e) => updateTool(index, 'name', e.target.value)}
                            placeholder="code_explainer"
                            className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`tool-${index}-description`} className="text-gray-300">Description</Label>
                          <Input
                            id={`tool-${index}-description`}
                            value={tool.description}
                            onChange={(e) => updateTool(index, 'description', e.target.value)}
                            placeholder="Explains complex code snippets"
                            className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`tool-${index}-result`} className="text-gray-300">Result (Optional)</Label>
                          <Input
                            id={`tool-${index}-result`}
                            value={tool.result || ""}
                            onChange={(e) => updateTool(index, 'result', e.target.value)}
                            placeholder="Here's a breakdown of the code..."
                            className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              
              {editMode === "json" && (
                <div className="space-y-2">
                  <Label htmlFor="json-editor" className="text-gray-300">JSON Request Body</Label>
                  <div className="text-xs text-muted-foreground mb-2">
                    Directly edit the JSON request. Changes will be reflected in the form when valid.
                  </div>
                  <Textarea
                    id="json-editor"
                    value={requestBody}
                    onChange={(e) => handleJsonEdit(e.target.value)}
                    className="font-mono text-xs bg-gray-800 border-gray-700 text-gray-200 min-h-[400px]"
                  />
                </div>
              )}
            </div>
          )}

          <Button 
            type="submit"
            disabled={loading || !endpoint}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? "Sending..." : "Send Request"}
            {!loading && <SendIcon className="ml-2 h-4 w-4" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 
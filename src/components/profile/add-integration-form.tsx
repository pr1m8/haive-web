"use client";

import { Card, CardContent } from "@haive/ui"
import { Input } from "@haive/ui"
import { Label } from "@haive/ui"
import { Button } from "@haive/ui"

interface AddIntegrationFormProps {
  integration: {
    provider: string;
    model: string;
    apiKey: string;
  };
  onChange: (data: { provider: string; model: string; apiKey: string }) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function AddIntegrationForm({
  integration,
  onChange,
  onSubmit,
  onCancel,
}: AddIntegrationFormProps) {
  return (
    <Card className="border-dashed animate-in fade-in-50 mb-6">
      <CardContent className="pt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="provider">Provider</Label>
          <Input
            id="provider"
            placeholder="e.g. OpenAI, Anthropic, Google"
            value={integration.provider}
            onChange={(e) =>
              onChange({ ...integration, provider: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            placeholder="e.g. GPT-4, Claude 3, Gemini Pro"
            value={integration.model}
            onChange={(e) =>
              onChange({ ...integration, model: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            placeholder="Enter your API key"
            value={integration.apiKey}
            onChange={(e) =>
              onChange({ ...integration, apiKey: e.target.value })
            }
          />
          <p className="text-xs text-muted-foreground">
            Your API keys are encrypted and securely stored
          </p>
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>Save Integration</Button>
        </div>
      </CardContent>
    </Card>
  );
}

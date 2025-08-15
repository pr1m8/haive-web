"use client";

import { Card, CardContent } from "@haive/ui"
import { Input } from "@haive/ui"
import { Label } from "@haive/ui"
import { Button } from "@haive/ui"

interface AddApiKeyFormProps {
  apiKey: {
    name: string;
    key: string;
  };
  onChange: (data: { name: string; key: string }) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function AddApiKeyForm({
  apiKey,
  onChange,
  onSubmit,
  onCancel,
}: AddApiKeyFormProps) {
  return (
    <Card className="border-dashed animate-in fade-in-50 mb-6">
      <CardContent className="pt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="keyName">Key Name</Label>
          <Input
            id="keyName"
            placeholder="e.g. Development Key"
            value={apiKey.name}
            onChange={(e) => onChange({ ...apiKey, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="key">API Key</Label>
          <Input
            id="key"
            type="password"
            placeholder="Enter your API key"
            value={apiKey.key}
            onChange={(e) => onChange({ ...apiKey, key: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            This key will be used to authenticate API requests
          </p>
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>Add Key</Button>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { IconKey, IconPlus } from "@tabler/icons-react";
import { ApiKeyItem } from "./api-key-item";
import { AddApiKeyForm } from "./add-api-key-form";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  suffix: string;
  createdAt: string;
  lastUsed: string;
}

interface ApiKeysTabProps {
  apiKeys: ApiKey[];
  showApiKeyState: { [key: string]: boolean };
  onToggleApiKeyVisibility: (id: string) => void;
  onAddApiKey: (key: { name: string; key: string }) => void;
  onDeleteApiKey: (id: string) => void;
}

export function ApiKeysTab({
  apiKeys,
  showApiKeyState,
  onToggleApiKeyVisibility,
  onAddApiKey,
  onDeleteApiKey,
}: ApiKeysTabProps) {
  const [isAddingKey, setIsAddingKey] = useState(false);
  const [newApiKey, setNewApiKey] = useState({ name: "", key: "" });

  const handleAddKey = () => {
    onAddApiKey(newApiKey);
    setNewApiKey({ name: "", key: "" });
    setIsAddingKey(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>API Keys</span>
          <Button size="sm" onClick={() => setIsAddingKey(true)}>
            <IconPlus className="mr-2 h-4 w-4" />
            New API Key
          </Button>
        </CardTitle>
        <CardDescription>
          Manage API keys for accessing the platform programmatically
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isAddingKey && (
          <AddApiKeyForm
            apiKey={newApiKey}
            onChange={setNewApiKey}
            onSubmit={handleAddKey}
            onCancel={() => setIsAddingKey(false)}
          />
        )}

        <div className="space-y-4">
          {apiKeys.length === 0 ? (
            <div className="text-center py-8 border rounded-lg">
              <IconKey className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <h3 className="text-lg font-medium">No API keys yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create an API key to access the platform programmatically
              </p>
              <Button size="sm" onClick={() => setIsAddingKey(true)}>
                <IconPlus className="mr-2 h-4 w-4" />
                New API Key
              </Button>
            </div>
          ) : (
            apiKeys.map((apiKey) => (
              <ApiKeyItem
                key={apiKey.id}
                apiKey={apiKey}
                isVisible={showApiKeyState[apiKey.id] || false}
                onToggleVisibility={onToggleApiKeyVisibility}
                onDelete={onDeleteApiKey}
              />
            ))
          )}
        </div>
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground">
          API keys give full access to your account. Keep them secure!
        </p>
      </CardFooter>
    </Card>
  );
}

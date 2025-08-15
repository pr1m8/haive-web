"use client";

import { Button } from "@haive/ui"
import { IconEye, IconEyeOff, IconTrash } from "@tabler/icons-react";

interface ApiKeyItemProps {
  apiKey: {
    id: string;
    name: string;
    prefix: string;
    suffix: string;
    createdAt: string;
    lastUsed: string;
  };
  isVisible: boolean;
  onToggleVisibility: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ApiKeyItem({
  apiKey,
  isVisible,
  onToggleVisibility,
  onDelete,
}: ApiKeyItemProps) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div>
        <div className="font-medium">{apiKey.name}</div>
        <div className="flex items-center text-sm text-muted-foreground">
          <span className="flex items-center">
            {isVisible ? (
              <>
                <span>
                  {apiKey.prefix}...{apiKey.suffix}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => onToggleVisibility(apiKey.id)}
                >
                  <IconEyeOff className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <span>••••••••••••</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => onToggleVisibility(apiKey.id)}
                >
                  <IconEye className="h-4 w-4" />
                </Button>
              </>
            )}
          </span>
          <span className="mx-2">•</span>
          <span>
            Created: {new Date(apiKey.createdAt).toLocaleDateString()}
          </span>
          <span className="mx-2">•</span>
          <span>
            Last used: {new Date(apiKey.lastUsed).toLocaleDateString()}
          </span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="text-destructive hover:text-destructive/90"
        onClick={() => onDelete(apiKey.id)}
      >
        <IconTrash className="h-4 w-4" />
      </Button>
    </div>
  );
}

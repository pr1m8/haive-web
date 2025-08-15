"use client";

import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  IconBrandOpenai,
  IconBrandGoogle,
  IconApiApp,
  IconSettings,
  IconEye,
  IconEyeOff,
  IconTrash,
} from "@tabler/icons-react";

interface IntegrationItemProps {
  integration: {
    id: string;
    provider: string;
    model: string;
    status: string;
    apiKey: string;
    connectedAt: string;
  };
  isVisible: boolean;
  onToggleVisibility: (id: string) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

export function IntegrationItem({
  integration,
  isVisible,
  onToggleVisibility,
  onUpdateStatus,
  onDelete,
}: IntegrationItemProps) {
  const getProviderIcon = (provider: string) => {
    switch (provider.toLowerCase()) {
      case "openai":
        return <IconBrandOpenai className="h-5 w-5" />;
      case "google":
        return <IconBrandGoogle className="h-5 w-5" />;
      default:
        return <IconApiApp className="h-5 w-5" />;
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center space-x-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          {getProviderIcon(integration.provider)}
        </div>
        <div>
          <div className="font-medium">
            {integration.provider} - {integration.model}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="flex items-center">
              {isVisible ? (
                <>
                  <span>API Key: sk_...{integration.apiKey}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onToggleVisibility(integration.id)}
                  >
                    <IconEyeOff className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <>
                  <span>API Key: ••••••••••••</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onToggleVisibility(integration.id)}
                  >
                    <IconEye className="h-4 w-4" />
                  </Button>
                </>
              )}
            </span>
            <span className="mx-2">•</span>
            <span>
              Connected on{" "}
              {new Date(integration.connectedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Badge
          variant={integration.status === "active" ? "default" : "secondary"}
        >
          {integration.status === "active" ? "Active" : "Inactive"}
        </Badge>
        <div className="flex space-x-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              onUpdateStatus(
                integration.id,
                integration.status === "active" ? "inactive" : "active",
              )
            }
          >
            <IconSettings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive/90"
            onClick={() => onDelete(integration.id)}
          >
            <IconTrash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

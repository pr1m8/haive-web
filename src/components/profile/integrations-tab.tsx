"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { IconApiApp, IconBrandGithub, IconPlus } from "@tabler/icons-react";
import { IntegrationItem } from "./integration-item";
import { AddIntegrationForm } from "./add-integration-form";

interface Integration {
  id: string;
  provider: string;
  model: string;
  status: string;
  apiKey: string;
  connectedAt: string;
}

interface IntegrationsTabProps {
  integrations: Integration[];
  showApiKeyState: { [key: string]: boolean };
  onToggleApiKeyVisibility: (id: string) => void;
  onAddIntegration: (integration: {
    provider: string;
    model: string;
    apiKey: string;
  }) => void;
  onUpdateIntegrationStatus: (id: string, status: string) => void;
  onDeleteIntegration: (id: string) => void;
}

export function IntegrationsTab({
  integrations,
  showApiKeyState,
  onToggleApiKeyVisibility,
  onAddIntegration,
  onUpdateIntegrationStatus,
  onDeleteIntegration,
}: IntegrationsTabProps) {
  const [isAddingIntegration, setIsAddingIntegration] = useState(false);
  const [newIntegration, setNewIntegration] = useState({
    provider: "",
    model: "",
    apiKey: "",
  });

  const handleAddIntegration = () => {
    onAddIntegration(newIntegration);
    setNewIntegration({ provider: "", model: "", apiKey: "" });
    setIsAddingIntegration(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>AI Model Integrations</span>
            <Button size="sm" onClick={() => setIsAddingIntegration(true)}>
              <IconPlus className="mr-2 h-4 w-4" />
              Add Model
            </Button>
          </CardTitle>
          <CardDescription>
            Connect different AI models and providers to use in your projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isAddingIntegration && (
            <AddIntegrationForm
              integration={newIntegration}
              onChange={setNewIntegration}
              onSubmit={handleAddIntegration}
              onCancel={() => setIsAddingIntegration(false)}
            />
          )}

          <div className="space-y-4">
            {integrations.length === 0 ? (
              <div className="text-center py-8 border rounded-lg">
                <IconApiApp className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                <h3 className="text-lg font-medium">No integrations yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect your first AI model to get started
                </p>
                <Button size="sm" onClick={() => setIsAddingIntegration(true)}>
                  <IconPlus className="mr-2 h-4 w-4" />
                  Add Integration
                </Button>
              </div>
            ) : (
              integrations.map((integration) => (
                <IntegrationItem
                  key={integration.id}
                  integration={integration}
                  isVisible={showApiKeyState[integration.id] || false}
                  onToggleVisibility={onToggleApiKeyVisibility}
                  onUpdateStatus={onUpdateIntegrationStatus}
                  onDelete={onDeleteIntegration}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>GitHub Integration</CardTitle>
          <CardDescription>
            Connect your GitHub account to sync repositories and enable CI/CD
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center p-4 border rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <IconBrandGithub className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium">GitHub</div>
                <div className="text-sm text-muted-foreground">
                  Not connected
                </div>
              </div>
            </div>
            <Button>Connect GitHub</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

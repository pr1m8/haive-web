"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Label } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import {
  CheckCircle,
  Copy,
  Key,
  Trash2,
  AlertCircle,
  Plus,
  LockIcon,
  Eye,
  EyeOff,
} from "lucide-react";
import { createSecret, deleteSecret, fetchSecrets } from "../actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"

interface Secret {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

// List of common AI providers
const PROVIDERS = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google AI" },
  { id: "mistral", name: "Mistral AI" },
  { id: "azure", name: "Azure OpenAI" },
  { id: "groq", name: "Groq" },
  { id: "cohere", name: "Cohere" },
  { id: "perplexity", name: "Perplexity" },
  { id: "huggingface", name: "HuggingFace" },
];

export function EnvSecretsSection({ userId }: { userId: string }) {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState<string | null>(null);
  const [providers, setProviders] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [selectedProviderType, setSelectedProviderType] =
    useState<string>("llm");
  const router = useRouter();

  // Fetch secrets when component mounts
  useEffect(() => {
    const getSecrets = async () => {
      setIsLoading(true);
      try {
        const result = await fetchSecrets();
        if (result.success) {
          setSecrets(
            result.secrets ? ([...result.secrets] as unknown as Secret[]) : [],
          );
        } else {
          setError(result.error || "Failed to fetch secrets");
        }
      } catch (error: any) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    getSecrets();
  }, [userId]);

  const handleCreateSecret = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await createSecret(formData);

      if (!result.success) {
        setError(result.error || "Failed to create secret");
      } else {
        setSuccess("Secret created successfully");
        // Reset the form
        const form = document.getElementById("secret-form") as HTMLFormElement;
        if (form) form.reset();
        // Refresh the secrets list
        const updatedResult = await fetchSecrets();
        if (updatedResult.success) {
          setSecrets(
            updatedResult.secrets
              ? ([...updatedResult.secrets] as unknown as Secret[])
              : [],
          );
        }
        router.refresh();
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSecret = async (secretId: string) => {
    try {
      const result = await deleteSecret(secretId);

      if (!result.success) {
        setError(result.error || "Failed to delete secret");
      } else {
        setSuccess("Secret deleted successfully");
        // Update local state
        setSecrets(secrets.filter((s) => s.id !== secretId));
        router.refresh();
      }
    } catch (error: any) {
      setError(error.message);
    }
  };

  const getProviderSecrets = () => {
    return secrets.filter((secret) => secret.name.startsWith("PROVIDER_"));
  };

  const getCustomSecrets = () => {
    return secrets.filter((secret) => !secret.name.startsWith("PROVIDER_"));
  };

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-0 shadow-none">
      <CardHeader>
        <CardTitle>Environment Secrets</CardTitle>
        <CardDescription>
          Manage API keys and secrets for providers and custom services
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-500/10 border-green-500/30 text-green-500">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Your Secrets</h3>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add Secret
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px]">
                <DialogHeader>
                  <DialogTitle>Add New Secret</DialogTitle>
                  <DialogDescription>
                    Create a new secret to securely store API keys or
                    credentials
                  </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="provider" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="provider">
                      Provider API Keys
                    </TabsTrigger>
                    <TabsTrigger value="custom">Custom Secrets</TabsTrigger>
                  </TabsList>

                  <TabsContent value="provider" className="space-y-4 mt-4">
                    <div className="space-y-4 mt-4">
                      <h3 className="text-lg font-medium">
                        Add Provider API Key
                      </h3>
                      <form
                        id="secret-form"
                        action={handleCreateSecret}
                        className="space-y-4"
                      >
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div>
                            <Label htmlFor="provider_name">Provider</Label>
                            <Select
                              name="provider_name"
                              value={selectedProviderType}
                              onValueChange={setSelectedProviderType}
                            >
                              <SelectTrigger className="bg-background/50">
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                              <SelectContent>
                                {PROVIDERS.map((provider) => (
                                  <SelectItem
                                    key={provider.id}
                                    value={provider.id}
                                  >
                                    {provider.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="secret_value">API Key</Label>
                            <Input
                              id="secret_value"
                              name="secret_value"
                              type="password"
                              placeholder="Enter API key"
                              required
                              className="bg-background/50"
                            />
                          </div>
                          <div className="flex items-end">
                            <Button
                              type="submit"
                              disabled={isLoading || !selectedProviderType}
                              className="w-full"
                            >
                              {isLoading ? "Saving..." : "Save API Key"}
                            </Button>
                          </div>
                        </div>
                      </form>
                    </div>

                    <div className="space-y-4 mt-8">
                      <h3 className="text-lg font-medium">
                        Your Provider API Keys
                      </h3>

                      {getProviderSecrets().length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No provider API keys found. Add one above.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {getProviderSecrets().map((secret) => {
                            // Extract provider name from PROVIDER_NAME_KEY format
                            const providerKey = secret.name
                              .replace("PROVIDER_", "")
                              .replace("_KEY", "")
                              .toLowerCase();
                            const provider = PROVIDERS.find(
                              (p) => p.id === providerKey.toLowerCase(),
                            ) || { name: providerKey };

                            return (
                              <div
                                key={secret.id}
                                className="flex items-center justify-between p-4 bg-background/50 rounded-lg border"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="bg-primary/10 p-2 rounded-full">
                                    <Key className="h-4 w-4 text-primary" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-medium">
                                      {provider.name}
                                    </h4>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-muted-foreground">
                                        Added{" "}
                                        {new Date(
                                          secret.created_at,
                                        ).toLocaleDateString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => handleDeleteSecret(secret.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="custom" className="space-y-4 mt-4">
                    <div className="space-y-4 mt-4">
                      <h3 className="text-lg font-medium">Add Custom Secret</h3>
                      <form
                        id="custom-secret-form"
                        action={handleCreateSecret}
                        className="space-y-4"
                      >
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label htmlFor="secret_name">Secret Name</Label>
                            <Input
                              id="secret_name"
                              name="secret_name"
                              placeholder="e.g. DATABASE_URL"
                              required
                              className="bg-background/50"
                            />
                          </div>
                          <div>
                            <Label htmlFor="secret_value">Secret Value</Label>
                            <Input
                              id="secret_value"
                              name="secret_value"
                              type="password"
                              placeholder="Enter secret value"
                              required
                              className="bg-background/50"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Label htmlFor="description">
                              Description (Optional)
                            </Label>
                            <Input
                              id="description"
                              name="description"
                              placeholder="What is this secret used for?"
                              className="bg-background/50"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <Button
                              type="submit"
                              disabled={isLoading}
                              className="w-full sm:w-auto"
                            >
                              {isLoading ? "Saving..." : "Save Secret"}
                            </Button>
                          </div>
                        </div>
                      </form>
                    </div>

                    <div className="space-y-4 mt-8">
                      <h3 className="text-lg font-medium">
                        Your Custom Secrets
                      </h3>

                      {getCustomSecrets().length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No custom secrets found. Add one above.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {getCustomSecrets().map((secret) => (
                            <div
                              key={secret.id}
                              className="flex items-center justify-between p-4 bg-background/50 rounded-lg border"
                            >
                              <div className="flex items-center gap-3">
                                <div className="bg-primary/10 p-2 rounded-full">
                                  <Key className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-medium">
                                    {secret.name}
                                  </h4>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">
                                      {secret.description || "No description"}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      • Added{" "}
                                      {new Date(
                                        secret.created_at,
                                      ).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleDeleteSecret(secret.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading && (
            <div className="py-8 text-center">Loading secrets...</div>
          )}

          {!isLoading && secrets.length === 0 && (
            <div className="py-8 text-center border rounded-lg">
              <LockIcon className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <p className="mt-2 text-sm text-muted-foreground">
                No secrets added yet.
              </p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Secrets allow you to securely store API keys and credentials.
              </p>
            </div>
          )}

          {!isLoading && secrets.length > 0 && (
            <div className="space-y-3">
              {secrets.map((secret) => (
                <div
                  key={secret.id}
                  className="flex items-center justify-between p-4 bg-background/50 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <LockIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">{secret.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {secret.description || "No description"}
                        </span>
                        <span className="text-xs text-muted-foreground/60">
                          Created{" "}
                          {new Date(secret.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteSecret(secret.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <span>Important Security Information</span>
            </h4>
            <p className="mt-2 text-xs text-muted-foreground">
              Your secrets are encrypted at rest and are only decrypted when
              needed by your applications. For maximum security, use
              environment-specific secrets in different environments.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

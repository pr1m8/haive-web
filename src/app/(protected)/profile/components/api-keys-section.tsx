"use client";

import { useState, useEffect, useCallback } from "react";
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
  Upload,
} from "lucide-react";
import {
  createApiKey,
  deleteApiKey,
  createSecret,
  deleteSecret,
  fetchSecrets,
  fetchApiKeys,
  batchImportSecrets,
} from "../actions";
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
import { Textarea } from "@haive/ui"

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
  { id: "custom", name: "Custom Provider" },
];

interface Secret {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at?: string;
}

interface ApiKey {
  id: string;
  name: string;
  api_key: string;
  created_at: string;
  expires_at: string;
}

export function ApiKeysSection({ userId }: { userId: string }) {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSecret, setShowSecret] = useState<string | null>(null);
  const [selectedProviderType, setSelectedProviderType] =
    useState<string>("openai");
  const [customProviderName, setCustomProviderName] = useState<string>("");
  const [envFileContent, setEnvFileContent] = useState<string>("");
  const router = useRouter();

  // Fetch API keys and secrets
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch both secrets and API keys
        const secretsResult = await fetchSecrets();
        const apiKeysResult = await fetchApiKeys();

        if (secretsResult.success && secretsResult.secrets) {
          setSecrets(secretsResult.secrets as Secret[]);
        } else if (secretsResult.error) {
          console.error("Error loading secrets:", secretsResult.error);
          // Don't show error to user, just log it
        }

        if (apiKeysResult.success && apiKeysResult.apiKeys) {
          setApiKeys(apiKeysResult.apiKeys as ApiKey[]);
        } else if (apiKeysResult.error) {
          console.error("Error loading API keys:", apiKeysResult.error);
          // Don't show error to user, just log it
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to fetch data";
        console.error("Error in fetchData:", errorMessage);
        // Only set error state for unexpected errors, not for expected "relation does not exist" errors
        if (
          !errorMessage.includes("relation") &&
          !errorMessage.includes("does not exist")
        ) {
          setError(errorMessage);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreateKey = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setNewApiKey(null);

    try {
      const result = await createApiKey(formData);

      if (!result.success) {
        setError(result.error || "Failed to create API key");
      } else {
        setNewApiKey(result.apiKey ?? null);
        setSuccess("API key created successfully");
        // Reset the form
        const form = document.getElementById("api-key-form") as HTMLFormElement;
        form?.reset();
        router.refresh();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create API key";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteKey = async (keyId: string) => {
    try {
      const result = await deleteApiKey(keyId);

      if (!result.success) {
        setError(result.error || "Failed to delete API key");
      } else {
        setSuccess("API key deleted successfully");
        router.refresh();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete API key";
      setError(errorMessage);
    }
  };

  const handleCreateSecret = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Handle custom provider if selected
      if (selectedProviderType === "custom" && customProviderName) {
        // Remove the original provider_name and add the custom one
        formData.delete("provider_name");
        formData.append(
          "provider_name",
          customProviderName.toLowerCase().replace(/\s/g, "_"),
        );
      }

      const result = await createSecret(formData);

      if (!result.success) {
        setError(result.error || "Failed to create secret");
      } else {
        setSuccess("Secret created successfully");
        // Reset the form
        const form = document.getElementById("secret-form") as HTMLFormElement;
        form?.reset();
        setCustomProviderName("");
        // Refresh the secrets list
        const updatedResult = await fetchSecrets();
        if (updatedResult.success && updatedResult.secrets) {
          setSecrets(updatedResult.secrets as Secret[]);
        }
        router.refresh();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create secret";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSecret = async (secretId: string) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await deleteSecret(secretId);

      if (!result.success) {
        setError(result.error || "Failed to delete secret");
      } else {
        setSuccess("Secret deleted successfully");
        // Refresh the secrets list
        const updatedResult = await fetchSecrets();
        if (updatedResult.success && updatedResult.secrets) {
          setSecrets(updatedResult.secrets as Secret[]);
        }
        router.refresh();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete secret";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getProviderSecrets = () => {
    return secrets.filter((secret) => secret.name.startsWith("PROVIDER_"));
  };

  const getCustomSecrets = () => {
    return secrets.filter((secret) => !secret.name.startsWith("PROVIDER_"));
  };

  // Handle env file upload and parsing
  const handleEnvFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setEnvFileContent(content || "");
    };
    reader.readAsText(file);
  };

  const parseEnvFile = useCallback((content: string) => {
    if (!content) return [];

    const lines = content.split("\n");
    const envVars: { key: string; value: string }[] = [];

    lines.forEach((line) => {
      // Skip comments and empty lines
      if (line.startsWith("#") || !line.trim()) return;

      // Match KEY=VALUE pattern
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || "";

        // Remove surrounding quotes if present
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          value = value.substring(1, value.length - 1);
        }

        envVars.push({ key, value });
      }
    });

    return envVars;
  }, []);

  const handleImportEnvFile = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const envVars = parseEnvFile(envFileContent);
      if (envVars.length === 0) {
        setError("No valid environment variables found in the file");
        return;
      }

      // Convert to format expected by batchImportSecrets
      const secretsToImport = envVars.map(({ key, value }) => ({
        key,
        value,
        description: `Imported from .env file on ${new Date().toLocaleDateString()}`,
      }));

      // Use the batch import function for better efficiency
      const result = await batchImportSecrets(secretsToImport);

      if (result.success) {
        const importedCount = result.imported || 0;
        const failedCount = result.failed || 0;
        setSuccess(
          `Successfully imported ${importedCount} secrets${failedCount > 0 ? ` (${failedCount} failed)` : ""}`,
        );

        // Refresh the secrets list
        const updatedResult = await fetchSecrets();
        if (updatedResult.success && updatedResult.secrets) {
          setSecrets(updatedResult.secrets as Secret[]);
        }

        // Clear file input
        setEnvFileContent("");
        const fileInput = document.getElementById(
          "env-file-input",
        ) as HTMLInputElement;
        if (fileInput) fileInput.value = "";
      } else {
        setError(
          result.error ||
            `Failed to import secrets. Please check the file format.`,
        );

        // Log detailed errors if available
        if (result.errors && result.errors.length > 0) {
          console.error("Import errors:", result.errors);
        }
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to import secrets";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-0 shadow-none">
      <CardHeader>
        <CardTitle>Secrets & API Keys</CardTitle>
        <CardDescription>
          Manage API keys, environment variables, and other secrets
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

        {newApiKey && (
          <Alert className="bg-yellow-500/10 border-yellow-500/30">
            <div className="flex flex-col w-full">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">New API Key Created</h4>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1"
                  onClick={() => copyToClipboard(newApiKey)}
                >
                  {copied ? (
                    <CheckCircle className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
              <p className="text-xs mt-1 mb-2">
                This key will only be displayed once. Store it securely!
              </p>
              <code className="bg-background/50 p-2 rounded text-xs font-mono break-all">
                {newApiKey}
              </code>
            </div>
          </Alert>
        )}

        <Tabs defaultValue="provider-keys" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="provider-keys">Provider Keys</TabsTrigger>
            <TabsTrigger value="api-keys">Application API Keys</TabsTrigger>
            <TabsTrigger value="custom-secrets">Custom Secrets</TabsTrigger>
            <TabsTrigger value="import-env">Import from .env</TabsTrigger>
          </TabsList>

          {/* Provider API Keys Tab */}
          <TabsContent value="provider-keys" className="space-y-6 mt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Provider API Keys</h3>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Provider Key
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Add Provider API Key</DialogTitle>
                    <DialogDescription>
                      Add API keys for AI providers and other services
                    </DialogDescription>
                  </DialogHeader>

                  <form
                    id="secret-form"
                    action={handleCreateSecret}
                    className="space-y-4 mt-4"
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
                              <SelectItem key={provider.id} value={provider.id}>
                                {provider.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {selectedProviderType === "custom" && (
                        <div>
                          <Label htmlFor="custom_provider_name">
                            Custom Provider Name
                          </Label>
                          <Input
                            id="custom_provider_name"
                            value={customProviderName}
                            onChange={(e) =>
                              setCustomProviderName(e.target.value)
                            }
                            placeholder="e.g. Replicate, Claude"
                            required
                            className="bg-background/50"
                          />
                        </div>
                      )}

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
                          disabled={
                            isLoading ||
                            !selectedProviderType ||
                            (selectedProviderType === "custom" &&
                              !customProviderName)
                          }
                          className="w-full"
                        >
                          {isLoading ? "Saving..." : "Save API Key"}
                        </Button>
                      </div>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {getProviderSecrets().length === 0 ? (
              <div className="py-8 text-center border rounded-lg">
                <LockIcon className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No provider API keys added yet.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Add API keys for OpenAI, Anthropic, and other AI providers.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {getProviderSecrets().map((secret) => {
                  // Extract provider name from PROVIDER_NAME_KEY format
                  const providerKey = secret.name
                    .replace("PROVIDER_", "")
                    .replace("_KEY", "")
                    .toLowerCase();

                  // Find predefined provider or create a custom display
                  const predefinedProvider = PROVIDERS.find(
                    (p) => p.id === providerKey.toLowerCase(),
                  );
                  const displayName = predefinedProvider
                    ? predefinedProvider.name
                    : providerKey
                        .split("_")
                        .map(
                          (word) =>
                            word.charAt(0).toUpperCase() + word.slice(1),
                        )
                        .join(" ");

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
                          <h4 className="text-sm font-medium">{displayName}</h4>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              Added{" "}
                              {new Date(secret.created_at).toLocaleDateString()}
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
          </TabsContent>

          {/* Application API Keys Tab */}
          <TabsContent value="api-keys" className="space-y-6 mt-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">
                Create Application API Key
              </h3>
              <form
                id="api-key-form"
                action={handleCreateKey}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Label htmlFor="key_name">Key Name</Label>
                    <Input
                      id="key_name"
                      name="key_name"
                      placeholder="e.g. Development, Production"
                      required
                      className="bg-background/50"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? "Creating..." : "Create Key"}
                    </Button>
                  </div>
                </div>
              </form>
            </div>

            {apiKeys.length === 0 ? (
              <div className="py-8 text-center border rounded-lg mt-6">
                <Key className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No API keys created yet.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Create API keys to access your application programmatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4 mt-6">
                <h3 className="text-lg font-medium">Your API Keys</h3>
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-4 bg-background/50 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-full">
                          <Key className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium">{key.name}</h4>
                          <div className="flex items-center gap-2">
                            <code className="text-xs">
                              sk_•••••{key.api_key.slice(-4)}
                            </code>
                            <span className="text-xs text-muted-foreground">
                              Created{" "}
                              {new Date(key.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteKey(key.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Custom Secrets Tab */}
          <TabsContent value="custom-secrets" className="space-y-6 mt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Custom Secrets</h3>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Custom Secret
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Add Custom Secret</DialogTitle>
                    <DialogDescription>
                      Create a custom environment variable or secret
                    </DialogDescription>
                  </DialogHeader>

                  <form
                    id="custom-secret-form"
                    action={handleCreateSecret}
                    className="space-y-4 mt-4"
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
                </DialogContent>
              </Dialog>
            </div>

            {getCustomSecrets().length === 0 ? (
              <div className="py-8 text-center border rounded-lg">
                <LockIcon className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No custom secrets found.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Add custom environment variables and secrets for your
                  applications.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {getCustomSecrets().map((secret) => (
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
                            • Added{" "}
                            {new Date(secret.created_at).toLocaleDateString()}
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
          </TabsContent>

          {/* Import from .env file Tab */}
          <TabsContent value="import-env" className="space-y-6 mt-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">
                Import Secrets from .env File
              </h3>
              <div className="border rounded-lg p-6 bg-background/30">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="env-file-input" className="mb-2 block">
                      Select .env File
                    </Label>
                    <Input
                      id="env-file-input"
                      type="file"
                      accept=".env"
                      onChange={handleEnvFileUpload}
                      className="bg-background/50"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Upload a .env file to import its keys as secrets. The file
                      will be processed locally in your browser.
                    </p>
                  </div>

                  {envFileContent && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Preview</h4>
                        <div className="bg-background/50 p-3 rounded-md border">
                          <pre className="text-xs overflow-auto max-h-48">
                            {parseEnvFile(envFileContent).map(
                              ({ key, value }, idx) => (
                                <div key={idx} className="mb-1">
                                  <span className="text-green-500">{key}</span>=
                                  <span className="text-muted-foreground">
                                    {value.substring(0, 3)}•••
                                  </span>
                                </div>
                              ),
                            )}
                          </pre>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Found {parseEnvFile(envFileContent).length}{" "}
                          environment variables
                        </p>
                      </div>

                      <Button
                        onClick={handleImportEnvFile}
                        disabled={
                          isLoading || parseEnvFile(envFileContent).length === 0
                        }
                        className="gap-2"
                      >
                        <Upload className="h-4 w-4" />
                        {isLoading ? "Importing..." : "Import Secrets"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <span>Security Information</span>
          </h4>
          <p className="mt-2 text-xs text-muted-foreground">
            Your secrets and API keys are encrypted at rest and are only
            decrypted when needed by your applications. Never share your keys or
            include them in client-side code.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

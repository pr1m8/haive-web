"use client";

import { useState } from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Label } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import { AlertCircle, CheckCircle, Copy, Check } from "lucide-react";
import { createApiKey } from "../actions";

export function ApiKeyForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setNewApiKey(null);
    setCopied(false);

    try {
      const result = await createApiKey(formData);

      if (!result.success) {
        setError(result.error || "Something went wrong");
      } else {
        setNewApiKey(result.apiKey || null);
        // Reset form
        (document.getElementById("api-key-form") as HTMLFormElement).reset();
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (newApiKey) {
      navigator.clipboard
        .writeText(newApiKey)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch((err) => {
          console.error("Failed to copy: ", err);
        });
    }
  };

  return (
    <form id="api-key-form" action={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {newApiKey && (
        <Alert
          variant="default"
          className="bg-green-50 border-green-200 text-green-800"
        >
          <CheckCircle className="h-4 w-4 text-green-500" />
          <AlertDescription className="flex flex-col gap-2">
            <p>
              API key created successfully! Copy your key now. It won't be shown
              again.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <code className="bg-gray-100 p-2 rounded text-sm flex-1 overflow-x-auto">
                {newApiKey}
              </code>
              <Button
                variant="outline"
                size="sm"
                onClick={copyToClipboard}
                type="button"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">API Key Name</Label>
        <Input
          id="name"
          name="name"
          placeholder="Give your API key a name (e.g. Development, Production)"
          required
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create API Key"}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Label } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import { AlertCircle, CheckCircle } from "lucide-react";
import { createTeam } from "../actions";

export function TeamCreateForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await createTeam(formData);

      if (!result.success) {
        setError(result.error || "Something went wrong");
      } else {
        setSuccess("Team created successfully");
        // Reset form
        (document.getElementById("team-form") as HTMLFormElement).reset();
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form id="team-form" action={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert
          variant="default"
          className="bg-green-50 border-green-200 text-green-800"
        >
          <CheckCircle className="h-4 w-4 text-green-500" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Team Name</Label>
        <Input id="name" name="name" placeholder="Enter team name" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Brief description of your team"
          rows={3}
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create Team"}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Label } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import { AlertCircle, CheckCircle } from "lucide-react";
import { updateProfile } from "../actions";

export function ProfileForm({ userData }: { userData: any }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await updateProfile(formData);

      if (!result.success) {
        setError(result.error || "Something went wrong");
      } else {
        setSuccess("Profile updated successfully");
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form action={handleSubmit} className="space-y-4">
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
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={userData.user.email} disabled />
        <p className="text-sm text-muted-foreground">
          Your email address cannot be changed
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          placeholder="Choose a username"
          defaultValue={userData.profile?.username || ""}
          required
        />
        <p className="text-sm text-muted-foreground">
          This will be your public username
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="display_name">Display Name</Label>
        <Input
          id="display_name"
          name="display_name"
          placeholder="Your display name"
          defaultValue={userData.profile?.display_name || ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="avatar_url">Avatar URL</Label>
        <Input
          id="avatar_url"
          name="avatar_url"
          placeholder="URL to your avatar image"
          defaultValue={userData.profile?.avatar_url || ""}
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Label } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { CheckCircle, AlertCircle } from "lucide-react";
import { updateProfile } from "../actions";

export function ProfileInfo({ user, profile }: { user: any; profile: any }) {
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
    <Card className="bg-card/60 backdrop-blur-sm border-0 shadow-none">
      <CardHeader>
        <CardTitle>Your Profile</CardTitle>
        <CardDescription>
          Update your profile information and preferences
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-500/10 border-green-500/30 text-green-500">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <form action={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={user.email}
              disabled
              className="bg-background/50"
            />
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
              defaultValue={profile?.username || ""}
              required
              className="bg-background/50"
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
              defaultValue={profile?.display_name || ""}
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar_url">Avatar URL</Label>
            <Input
              id="avatar_url"
              name="avatar_url"
              placeholder="URL to your avatar image"
              defaultValue={profile?.avatar_url || ""}
              className="bg-background/50"
            />
          </div>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

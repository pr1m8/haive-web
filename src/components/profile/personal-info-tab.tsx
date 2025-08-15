"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Input } from "@haive/ui"
import { Label } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Switch } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Button } from "@haive/ui"

interface PersonalInfoProps {
  user: {
    name: string;
    email: string;
    role: string;
    bio: string;
    preferences: {
      notifications: boolean;
      twoFactorAuth: boolean;
      darkMode: boolean;
    };
  };
  editedUser: {
    name: string;
    email: string;
    role: string;
    bio: string;
    preferences: {
      notifications: boolean;
      twoFactorAuth: boolean;
      darkMode: boolean;
    };
  };
  isEditing: boolean;
  onEditUserChange: (editedUser: any) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function PersonalInfoTab({
  user,
  editedUser,
  isEditing,
  onEditUserChange,
  onCancel,
  onSave,
}: PersonalInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Information</CardTitle>
        <CardDescription>
          Manage your personal information and account settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={isEditing ? editedUser.name : user.name}
              onChange={(e) =>
                onEditUserChange({
                  ...editedUser,
                  name: e.target.value,
                })
              }
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={isEditing ? editedUser.email : user.email}
              onChange={(e) =>
                onEditUserChange({
                  ...editedUser,
                  email: e.target.value,
                })
              }
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              value={isEditing ? editedUser.role : user.role}
              onChange={(e) =>
                onEditUserChange({
                  ...editedUser,
                  role: e.target.value,
                })
              }
              disabled={!isEditing}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            rows={4}
            value={isEditing ? editedUser.bio : user.bio}
            onChange={(e) =>
              onEditUserChange({
                ...editedUser,
                bio: e.target.value,
              })
            }
            disabled={!isEditing}
            className="resize-none"
          />
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Preferences</h3>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notifications">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive email updates about your account activity
              </p>
            </div>
            <Switch
              id="notifications"
              checked={
                isEditing
                  ? editedUser.preferences.notifications
                  : user.preferences.notifications
              }
              onCheckedChange={(checked) =>
                onEditUserChange({
                  ...editedUser,
                  preferences: {
                    ...editedUser.preferences,
                    notifications: checked,
                  },
                })
              }
              disabled={!isEditing}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="twoFA">Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Switch
              id="twoFA"
              checked={
                isEditing
                  ? editedUser.preferences.twoFactorAuth
                  : user.preferences.twoFactorAuth
              }
              onCheckedChange={(checked) =>
                onEditUserChange({
                  ...editedUser,
                  preferences: {
                    ...editedUser.preferences,
                    twoFactorAuth: checked,
                  },
                })
              }
              disabled={!isEditing}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="darkMode">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Use dark theme by default
              </p>
            </div>
            <Switch
              id="darkMode"
              checked={
                isEditing
                  ? editedUser.preferences.darkMode
                  : user.preferences.darkMode
              }
              onCheckedChange={(checked) =>
                onEditUserChange({
                  ...editedUser,
                  preferences: { ...editedUser.preferences, darkMode: checked },
                })
              }
              disabled={!isEditing}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        {isEditing && (
          <Button variant="outline" className="mr-2" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {isEditing && <Button onClick={onSave}>Save Changes</Button>}
      </CardFooter>
    </Card>
  );
}

"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Switch } from "@haive/ui"
import {
  IconBrandGithub,
  IconBrandTwitter,
  IconBrandLinkedin,
} from "@tabler/icons-react";
import { RoleSelector } from "./components/role-selector";
import { ProfileInfo } from "./components/profile-info";
import { ProfileForm } from "./components/profile-form";
import { ApiKeysSection } from "./components/api-keys-section";
import { GitHubIntegration } from "./components/github-integration";
import { toast } from "sonner";

/**
 * Default Profile Page - used for managing account settings
 * This page is accessed directly at /profile and contains all settings
 */
export default function ProfilePage() {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Settings state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Integrations state
  const [githubConnected, setGithubConnected] = useState(false);
  const [twitterConnected, setTwitterConnected] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [marketplacePublisher, setMarketplacePublisher] = useState(false);

  // Function to fetch user data
  const fetchUserData = async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        // Get the list of linked providers
        const {
          data: { identities },
        } = await supabase.auth.getUser();
        const isGithubLinked = identities?.some(
          (identity: any) => identity.provider === "github",
        );

        setUserData({
          user,
          profile,
          providers: {
            github: isGithubLinked,
          },
        });

        // Check if GitHub account is connected
        if (isGithubLinked) {
          setGithubConnected(true);
        }

        // Check if user is a marketplace publisher
        if (profile?.is_publisher) {
          setMarketplacePublisher(true);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    } else {
      // Redirect to login if not authenticated
      redirect("/login");
    }
    setLoading(false);
  };

  // Load data on initial page load
  useEffect(() => {
    fetchUserData();
  }, []);

  // Reload data when returning from OAuth flow
  useEffect(() => {
    // Check if we have a success or error message in the URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has("success") || urlParams.has("error")) {
      fetchUserData();

      // Optionally show a toast message
      if (urlParams.has("success")) {
        toast.success(urlParams.get("success"));
      }
      if (urlParams.has("error")) {
        toast.error(urlParams.get("error"));
      }

      // Clean up the URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  // If we don't have user data yet, show a loading state
  if (loading) {
    return <div className="p-8">Loading your profile...</div>;
  }

  const connectGithub = () => {
    // This would be replaced with actual OAuth flow
    alert("This would connect to GitHub's OAuth flow");
    setGithubConnected(true);
  };

  const disconnectGithub = () => {
    // This would remove the connection in the database
    alert("This would disconnect your GitHub account");
    setGithubConnected(false);
  };

  const enableMarketplacePublisher = () => {
    // This would enable the user as a marketplace publisher
    alert("This would enable you as a marketplace publisher");
    setMarketplacePublisher(true);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="info" className="w-full">
        <TabsList className="w-full grid grid-cols-5 mb-8">
          <TabsTrigger value="info">Personal Info</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="role">Role Settings</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="settings">Account Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>
                Update your account details and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ProfileInfo
                user={userData.user}
                profile={userData.profile || {}}
              />
              <ProfileForm userData={userData} />

              {userData.profile?.username && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="font-medium mb-2">Public Profile</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Your public profile is available at:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted px-2 py-1 rounded text-sm">
                      /profile/{userData.profile.username}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        window.open(
                          `/profile/${userData.profile.username}`,
                          "_blank",
                        )
                      }
                    >
                      View
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
              <CardDescription>
                Manage all your integrations in one place
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8">
                <IconPlug className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Integration Management</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Manage OAuth providers, AI models, and third-party services all in one dedicated page.
                </p>
                <Button asChild>
                  <a href="/integrations" className="flex items-center gap-2">
                    <IconPlug className="h-4 w-4" />
                    Go to Integrations
                  </a>
                </Button>
              </div>
              
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-medium mb-4">Quick GitHub Setup</h4>
                <GitHubIntegration
                  isCurrentUser={true}
                  githubUsername={userData.profile?.github_username || null}
                  username={userData.profile?.username}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="role">
          <Card>
            <CardHeader>
              <CardTitle>Role Settings</CardTitle>
              <CardDescription>
                Manage your role and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RoleSelector currentRole={userData.profile?.user_role} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys">
          <ApiKeysSection userId={userData.user.id} />
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>
                  Manage your account preferences and security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-muted-foreground">
                      Receive email notifications about your account
                    </p>
                  </div>
                  <Switch
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Two-Factor Authentication</h3>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Switch
                    checked={twoFactorAuth}
                    onCheckedChange={setTwoFactorAuth}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Dark Mode</h3>
                    <p className="text-sm text-muted-foreground">
                      Toggle between light and dark mode
                    </p>
                  </div>
                  <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>
                  Actions that can permanently affect your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-destructive">
                    Delete Account
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all data
                  </p>
                  <Button
                    variant="destructive"
                    className="mt-2"
                    onClick={() => {
                      // Add confirmation dialog here
                      alert("This feature is not yet implemented");
                    }}
                  >
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Button } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { AlertCircle, Github, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@haive/ui"
import { createClient } from "@/utils/supabase/client";

interface GitHubIntegrationProps {
  username?: string;
  githubUsername?: string | null;
  isCurrentUser: boolean;
}

export function GitHubIntegration({
  username,
  githubUsername,
  isCurrentUser,
}: GitHubIntegrationProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedUsername, setConnectedUsername] = useState<string | null>(
    null,
  );
  const [isFetchingUsername, setIsFetchingUsername] = useState(false);

  // Attempt to fetch GitHub username using GitHub API
  const fetchGitHubUsername = async (userId: string) => {
    try {
      setIsFetchingUsername(true);

      // First try to get the session which may contain provider tokens
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      console.log("SESSION DATA:", sessionData);

      // Check if we have a provider token (GitHub access token)
      const providerToken = sessionData?.session?.provider_token;

      if (providerToken) {
        console.log("Found provider token, attempting GitHub API call");

        // Use GitHub API to get user profile
        const response = await fetch("https://api.github.com/user", {
          headers: {
            Authorization: `Bearer ${providerToken}`,
            Accept: "application/vnd.github.v3+json",
          },
        });

        if (response.ok) {
          const githubProfile = await response.json();
          console.log("GitHub profile:", githubProfile);

          if (githubProfile.login) {
            console.log("Found GitHub username:", githubProfile.login);
            setConnectedUsername(githubProfile.login);
            return githubProfile.login;
          }
        } else {
          console.log("GitHub API error:", await response.text());
        }
      } else {
        console.log("No provider token available");
      }

      return null;
    } catch (err) {
      console.error("Error fetching GitHub username:", err);
      return null;
    } finally {
      setIsFetchingUsername(false);
    }
  };

  // Check if user is connected to GitHub via Supabase identities
  useEffect(() => {
    const checkGitHubConnection = async () => {
      try {
        const supabase = createClient();

        // First check the session to ensure we have valid auth
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        console.log("SESSION DATA:", sessionData);

        if (sessionError) {
          console.error("Session error:", sessionError);
          setIsConnected(false);
          return;
        }

        if (!sessionData.session) {
          console.log("No active session found");
          setIsConnected(false);
          return;
        }

        // Get the current user with full details
        const { data, error } = await supabase.auth.getUser();

        if (error) {
          console.error("Error fetching user:", error);
          setIsConnected(false);
          return;
        }

        if (!data.user) {
          console.log("No user found");
          setIsConnected(false);
          return;
        }

        const user = data.user;
        console.log("FULL USER DATA:", user);
        console.log("APP METADATA:", user.app_metadata);
        console.log("USER METADATA:", user.user_metadata);

        console.log("IDENTITIES COUNT:", user.identities?.length || 0);

        if (user.identities && user.identities.length > 0) {
          console.log("ALL IDENTITIES:");
          user.identities.forEach((identity: any, index: number) => {
            console.log(`IDENTITY ${index}:`, {
              id: identity.id,
              provider: identity.provider,
              identity_data: identity.identity_data,
              created_at: identity.created_at,
              last_sign_in_at: identity.last_sign_in_at,
            });

            if (identity.identity_data) {
              console.log(
                `IDENTITY ${index} FIELDS:`,
                Object.keys(identity.identity_data),
              );
            }
          });

          console.log(
            "PROVIDERS FOUND:",
            user.identities.map((identity: any) => identity.provider),
          );
        } else {
          console.log("NO IDENTITIES FOUND FOR USER");
        }

        // Look specifically for GitHub provider in identities
        const gitHubIdentity = user.identities?.find(
          (identity: any) => identity.provider === "github",
        );

        console.log("GitHub identity found:", gitHubIdentity);

        if (gitHubIdentity) {
          console.log(
            "User is connected to GitHub via provider:",
            gitHubIdentity.provider,
          );
          setIsConnected(true);

          // First check if we have githubUsername from the profile
          if (githubUsername) {
            console.log("Using profile GitHub username:", githubUsername);
            setConnectedUsername(githubUsername);
          }
          // Otherwise attempt to fetch from GitHub API
          else {
            console.log("Attempting to fetch GitHub username from API");
            const fetchedUsername = await fetchGitHubUsername(user.id);

            if (!fetchedUsername) {
              console.log("No GitHub username found, using generic label");
              setConnectedUsername("GitHub User");
            }
          }
        } else {
          console.log("User is not connected to GitHub");
          setIsConnected(false);
          setConnectedUsername(null);
        }
      } catch (err) {
        console.error("Error checking GitHub connection:", err);
        setIsConnected(false);
      }
    };

    checkGitHubConnection();

    // Add auth state change listener to detect when GitHub auth completes
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: string, session: any) => {
      console.log("Auth state changed:", event, session?.user?.id);
      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        console.log("Auth state change triggered session check");
        checkGitHubConnection();
      }
    });

    // Clean up subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [githubUsername]);

  const handleConnectGitHub = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const supabase = createClient();

      // First check if GitHub provider is configured
      const { data: userData } = await supabase.auth.getUser();
      console.log("AUTH USER DATA:", userData);
      console.log("IDENTITIES:", userData?.user?.identities);

      if (userData?.user?.identities) {
        console.log(
          "PROVIDERS FOUND:",
          userData.user.identities.map((identity: any) => identity.provider),
        );
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect_to=/profile`,
          scopes: "read:user user:email repo",
        },
      });

      if (error) {
        console.error("GitHub OAuth error:", error);
        throw new Error(
          error.message || "Failed to initialize GitHub connection",
        );
      }

      if (data?.url) {
        console.log("Redirecting to GitHub OAuth URL:", data.url);
        window.location.href = data.url;
      } else {
        throw new Error("No OAuth URL returned");
      }
    } catch (err) {
      console.error("GitHub connection error:", err);
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred",
      );
      toast.error("Failed to connect to GitHub. Check console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnectGitHub = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Use Supabase client to disconnect GitHub
      const supabase = createClient();
      const { error } = await supabase.auth.unlinkIdentity({
        provider: "github",
      });

      if (error) {
        throw new Error(error.message || "Failed to disconnect GitHub account");
      }

      toast.success("GitHub account disconnected successfully");

      // Update local state
      setIsConnected(false);
      setConnectedUsername(null);

      // Reload the page to reflect changes
      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred",
      );
      toast.error("Failed to disconnect GitHub account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Github className="h-5 w-5" />
          GitHub Integration
        </CardTitle>
        <CardDescription>
          Connect your GitHub account to access repositories and enable
          Git-based workflows
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
              {error.includes("provider not found") && (
                <div className="mt-2 text-sm">
                  <p>
                    The GitHub provider is not configured in your Supabase
                    project.
                  </p>
                  <p className="mt-1">
                    Configure it at:{" "}
                    <a
                      href="https://supabase.com/dashboard/project/_/auth/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Supabase Dashboard → Authentication → Providers → GitHub
                    </a>
                  </p>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {isCurrentUser ? (
          isConnected ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Github className="h-5 w-5" />
                <span className="font-medium">Connected to:</span>
                {isFetchingUsername ? (
                  <span className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading username...
                  </span>
                ) : (
                  <a
                    href={`https://github.com/${connectedUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {connectedUsername}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="text-muted-foreground">
              No GitHub account connected. Connect your account to enable
              Git-based workflows.
            </div>
          )
        ) : (
          <div className="flex items-center gap-2">
            {isConnected ? (
              <>
                <Github className="h-5 w-5" />
                <span>GitHub:</span>
                <a
                  href={`https://github.com/${connectedUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {connectedUsername}
                </a>
              </>
            ) : (
              <span className="text-muted-foreground">
                No GitHub account connected
              </span>
            )}
          </div>
        )}
      </CardContent>
      {isCurrentUser && (
        <CardFooter className="flex justify-end">
          {isConnected ? (
            <Button
              variant="destructive"
              onClick={handleDisconnectGitHub}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                "Disconnect GitHub"
              )}
            </Button>
          ) : (
            <Button onClick={handleConnectGitHub} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Github className="mr-2 h-4 w-4" />
                  Connect GitHub
                </>
              )}
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

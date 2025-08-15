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
import { Badge } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@haive/ui"
import {
  IconChevronDown,
  IconChevronUp,
  IconExternalLink,
  IconCopy,
  IconCheck,
  IconSettings,
  IconBook,
} from "@tabler/icons-react";
import { toast } from "sonner";

interface SetupStep {
  title: string;
  description: string;
  action?: {
    type: "link" | "copy";
    url?: string;
    text?: string;
  };
}

interface ProviderConfig {
  name: string;
  displayName: string;
  documentationUrl: string;
  consoleUrl: string;
  redirectUrl: string;
  requiredEnvVars: Array<{
    name: string;
    description: string;
    example?: string;
  }>;
  setupSteps: SetupStep[];
  commonIssues: Array<{
    problem: string;
    solution: string;
  }>;
}

const PROVIDER_CONFIGS: Record<string, ProviderConfig> = {
  github: {
    name: "github",
    displayName: "GitHub",
    documentationUrl: "https://docs.github.com/en/developers/apps/building-oauth-apps",
    consoleUrl: "https://github.com/settings/developers",
    redirectUrl: `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback`,
    requiredEnvVars: [
      {
        name: "GITHUB_CLIENT_ID",
        description: "GitHub OAuth App Client ID",
        example: "Iv1.a629723bac6d4e9e",
      },
      {
        name: "GITHUB_CLIENT_SECRET",
        description: "GitHub OAuth App Client Secret",
        example: "abcd1234567890abcdef1234567890abcdef12",
      },
    ],
    setupSteps: [
      {
        title: "Create GitHub OAuth App",
        description: "Go to GitHub Developer Settings and create a new OAuth App",
        action: {
          type: "link",
          url: "https://github.com/settings/applications/new",
        },
      },
      {
        title: "Configure OAuth App",
        description: "Set your application name, homepage URL, and authorization callback URL",
      },
      {
        title: "Copy Client Credentials",
        description: "Copy the Client ID and generate a Client Secret",
      },
      {
        title: "Add to Supabase",
        description: "Add GitHub as an OAuth provider in your Supabase dashboard",
        action: {
          type: "link",
          url: "https://supabase.com/dashboard/project/_/auth/providers",
        },
      },
    ],
    commonIssues: [
      {
        problem: "Invalid redirect URI",
        solution: "Ensure the Authorization callback URL matches exactly with your redirect URL",
      },
      {
        problem: "Application not approved",
        solution: "Check if your GitHub OAuth app is set to public and approved",
      },
    ],
  },
  google: {
    name: "google",
    displayName: "Google",
    documentationUrl: "https://developers.google.com/identity/protocols/oauth2",
    consoleUrl: "https://console.developers.google.com",
    redirectUrl: `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback`,
    requiredEnvVars: [
      {
        name: "GOOGLE_CLIENT_ID",
        description: "Google OAuth 2.0 Client ID",
        example: "123456789-abcdefg.apps.googleusercontent.com",
      },
      {
        name: "GOOGLE_CLIENT_SECRET",
        description: "Google OAuth 2.0 Client Secret",
        example: "GOCSPX-abcd1234567890",
      },
    ],
    setupSteps: [
      {
        title: "Create Google Cloud Project",
        description: "Create a new project in Google Cloud Console",
        action: {
          type: "link",
          url: "https://console.cloud.google.com/projectcreate",
        },
      },
      {
        title: "Enable Google+ API",
        description: "Enable the Google+ API for your project",
      },
      {
        title: "Create OAuth 2.0 Credentials",
        description: "Go to Credentials page and create OAuth 2.0 Client ID",
        action: {
          type: "link",
          url: "https://console.developers.google.com/apis/credentials",
        },
      },
      {
        title: "Configure OAuth Consent Screen",
        description: "Set up your OAuth consent screen with required information",
      },
    ],
    commonIssues: [
      {
        problem: "Error 403: access_denied",
        solution: "Ensure your OAuth consent screen is configured and published",
      },
      {
        problem: "Invalid redirect URI",
        solution: "Add your exact redirect URI to the authorized redirect URIs list",
      },
    ],
  },
  discord: {
    name: "discord",
    displayName: "Discord",
    documentationUrl: "https://discord.com/developers/docs/topics/oauth2",
    consoleUrl: "https://discord.com/developers/applications",
    redirectUrl: `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback`,
    requiredEnvVars: [
      {
        name: "DISCORD_CLIENT_ID",
        description: "Discord Application Client ID",
        example: "123456789012345678",
      },
      {
        name: "DISCORD_CLIENT_SECRET",
        description: "Discord Application Client Secret",
        example: "abcdef1234567890abcdef1234567890",
      },
    ],
    setupSteps: [
      {
        title: "Create Discord Application",
        description: "Create a new application in Discord Developer Portal",
        action: {
          type: "link",
          url: "https://discord.com/developers/applications",
        },
      },
      {
        title: "Configure OAuth2 Settings",
        description: "Go to OAuth2 tab and add your redirect URLs",
      },
      {
        title: "Copy Client Credentials",
        description: "Copy the Client ID and Client Secret",
      },
    ],
    commonIssues: [
      {
        problem: "Invalid OAuth2 redirect",
        solution: "Ensure your redirect URL is exactly as configured in Discord",
      },
    ],
  },
};

interface ProviderSetupGuideProps {
  provider: string;
}

export function ProviderSetupGuide({ provider }: ProviderSetupGuideProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const config = PROVIDER_CONFIGS[provider];

  if (!config) {
    return (
      <Alert>
        <AlertDescription>
          Setup guide not available for {provider}. Please refer to the provider's documentation.
        </AlertDescription>
      </Alert>
    );
  }

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedText(null), 2000);
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconSettings className="h-5 w-5" />
            {config.displayName} Setup Guide
          </CardTitle>
          <CardDescription>
            Follow these steps to configure {config.displayName} OAuth integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <a
                href={config.documentationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <IconBook className="h-4 w-4" />
                Documentation
                <IconExternalLink className="h-3 w-3" />
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a
                href={config.consoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <IconSettings className="h-4 w-4" />
                Developer Console
                <IconExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Setup Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {config.setupSteps.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                  {index + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="font-medium">{step.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {step.description}
                  </div>
                  {step.action && (
                    <div className="pt-2">
                      {step.action.type === "link" && step.action.url && (
                        <Button variant="outline" size="sm" asChild>
                          <a
                            href={step.action.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2"
                          >
                            Open
                            <IconExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      )}
                      {step.action.type === "copy" && step.action.text && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(step.action.text!)}
                          className="flex items-center gap-2"
                        >
                          {copiedText === step.action.text ? (
                            <IconCheck className="h-3 w-3" />
                          ) : (
                            <IconCopy className="h-3 w-3" />
                          )}
                          Copy
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Environment Variables */}
      <Collapsible
        open={openSections.envVars}
        onOpenChange={() => toggleSection("envVars")}
      >
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50">
              <div className="flex items-center justify-between">
                <CardTitle>Environment Variables</CardTitle>
                {openSections.envVars ? (
                  <IconChevronUp className="h-4 w-4" />
                ) : (
                  <IconChevronDown className="h-4 w-4" />
                )}
              </div>
              <CardDescription>
                Required environment variables for {config.displayName}
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {config.requiredEnvVars.map((envVar) => (
                <div key={envVar.name} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      {envVar.name}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(envVar.name)}
                      className="h-6 w-6 p-0"
                    >
                      {copiedText === envVar.name ? (
                        <IconCheck className="h-3 w-3" />
                      ) : (
                        <IconCopy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {envVar.description}
                  </div>
                  {envVar.example && (
                    <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      Example: {envVar.example}
                    </div>
                  )}
                </div>
              ))}
              
              <Separator />
              
              <div className="space-y-2">
                <div className="font-medium">Redirect URL</div>
                <div className="flex items-center gap-2 p-2 bg-muted rounded">
                  <code className="text-sm flex-1">{config.redirectUrl}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(config.redirectUrl)}
                    className="h-6 w-6 p-0"
                  >
                    {copiedText === config.redirectUrl ? (
                      <IconCheck className="h-3 w-3" />
                    ) : (
                      <IconCopy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  Use this URL as the redirect/callback URL in your {config.displayName} application
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Common Issues */}
      <Collapsible
        open={openSections.issues}
        onOpenChange={() => toggleSection("issues")}
      >
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50">
              <div className="flex items-center justify-between">
                <CardTitle>Common Issues</CardTitle>
                {openSections.issues ? (
                  <IconChevronUp className="h-4 w-4" />
                ) : (
                  <IconChevronDown className="h-4 w-4" />
                )}
              </div>
              <CardDescription>
                Solutions to frequently encountered problems
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {config.commonIssues.map((issue, index) => (
                <div key={index} className="space-y-2">
                  <div className="font-medium text-red-600">{issue.problem}</div>
                  <div className="text-sm text-muted-foreground pl-4 border-l-2 border-muted">
                    {issue.solution}
                  </div>
                </div>
              ))}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
}
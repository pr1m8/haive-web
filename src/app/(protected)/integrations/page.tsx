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
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Dialog, DialogContent, DialogTrigger } from "@haive/ui"
import {
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandDiscord,
  IconBrandSlack,
  IconBrandApple,
  IconBrandFacebook,
  IconShield,
  IconCheck,
  IconX,
  IconRefresh,
  IconPlug,
  IconKey,
  IconDatabase,
  IconCloudDownload,
  IconSettings,
  IconHelp,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { ProviderHealthMonitor } from "@/components/integrations/provider-health-monitor";
import { ProviderSetupGuide } from "@/components/integrations/provider-setup-guide";
import { IntegrationsTab } from "@/components/profile/integrations-tab";

interface ConnectedProvider {
  id: string;
  provider: string;
  identity_data: any;
  created_at: string;
  last_sign_in_at: string;
}

interface OAuthProvider {
  id: string;
  name: string;
  displayName: string;
  icon: any;
  color: string;
  description: string;
  scopes?: string[];
  category: "authentication" | "development" | "communication" | "business";
  supportsUnlink: boolean;
}

const OAUTH_PROVIDERS: OAuthProvider[] = [
  {
    id: "github",
    name: "github",
    displayName: "GitHub",
    icon: IconBrandGithub,
    color: "bg-gray-900",
    description: "Access repositories, manage code, and enable Git workflows",
    scopes: ["read:user", "user:email", "repo"],
    category: "development",
    supportsUnlink: true,
  },
  {
    id: "google",
    name: "google",
    displayName: "Google",
    icon: IconBrandGoogle,
    color: "bg-red-500",
    description: "Access Google services and sync with Google Workspace",
    scopes: ["openid", "email", "profile"],
    category: "authentication",
    supportsUnlink: true,
  },
  {
    id: "twitter",
    name: "twitter",
    displayName: "Twitter",
    icon: IconBrandTwitter,
    color: "bg-blue-400",
    description: "Connect with Twitter API and manage social interactions",
    scopes: ["tweet.read", "users.read"],
    category: "communication",
    supportsUnlink: true,
  },
  {
    id: "linkedin_oidc",
    name: "linkedin_oidc",
    displayName: "LinkedIn",
    icon: IconBrandLinkedin,
    color: "bg-blue-600",
    description: "Professional networking and business connections",
    scopes: ["r_liteprofile", "r_emailaddress"],
    category: "business",
    supportsUnlink: true,
  },
  {
    id: "discord",
    name: "discord",
    displayName: "Discord",
    icon: IconBrandDiscord,
    color: "bg-indigo-600",
    description: "Connect with Discord communities and bots",
    scopes: ["identify", "email"],
    category: "communication",
    supportsUnlink: true,
  },
  {
    id: "slack_oidc",
    name: "slack_oidc",
    displayName: "Slack",
    icon: IconBrandSlack,
    color: "bg-green-600",
    description: "Workspace collaboration and team communication",
    scopes: ["openid", "profile", "email"],
    category: "business",
    supportsUnlink: true,
  },
  {
    id: "azure",
    name: "azure",
    displayName: "Microsoft",
    icon: IconCloudDownload,
    color: "bg-blue-500",
    description: "Microsoft 365 and Azure cloud services",
    scopes: ["openid", "profile", "email"],
    category: "business",
    supportsUnlink: true,
  },
  {
    id: "apple",
    name: "apple",
    displayName: "Apple",
    icon: IconBrandApple,
    color: "bg-gray-800",
    description: "Apple ID and ecosystem integration",
    scopes: ["name", "email"],
    category: "authentication",
    supportsUnlink: true,
  },
  {
    id: "facebook",
    name: "facebook",
    displayName: "Facebook",
    icon: IconBrandFacebook,
    color: "bg-blue-600",
    description: "Social media integration and audience insights",
    scopes: ["email", "public_profile"],
    category: "communication",
    supportsUnlink: true,
  },
];

export default function IntegrationsPage() {
  const [loading, setLoading] = useState(true);
  const [connectedProviders, setConnectedProviders] = useState<ConnectedProvider[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  // AI Models integration state
  const [aiIntegrations, setAiIntegrations] = useState<any[]>([]);
  const [showApiKeyState, setShowApiKeyState] = useState<{ [key: string]: boolean }>({});

  const fetchConnectedProviders = async () => {
    try {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        toast.error("Please sign in to view integrations");
        return;
      }

      setCurrentUser(user);
      
      // Map Supabase identities to our format
      const providers = user.identities?.map((identity: any) => ({
        id: identity.id,
        provider: identity.provider,
        identity_data: identity.identity_data,
        created_at: identity.created_at,
        last_sign_in_at: identity.last_sign_in_at,
      })) || [];

      setConnectedProviders(providers);
    } catch (error) {
      console.error("Error fetching connected providers:", error);
      toast.error("Failed to load integrations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectedProviders();

    // Listen for auth state changes
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          fetchConnectedProviders();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleConnect = async (provider: OAuthProvider) => {
    try {
      setConnecting(provider.id);
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider.name as any,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect_to=/integrations`,
          scopes: provider.scopes?.join(" "),
        },
      });

      if (error) {
        throw error;
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error(`Error connecting ${provider.displayName}:`, error);
      
      if (error.message?.includes("provider not found")) {
        toast.error(
          `${provider.displayName} OAuth provider is not configured in your Supabase project. Please configure it in the Supabase Dashboard.`
        );
      } else {
        toast.error(`Failed to connect ${provider.displayName}: ${error.message}`);
      }
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (provider: OAuthProvider) => {
    try {
      setDisconnecting(provider.id);
      const supabase = createClient();

      const { error } = await supabase.auth.unlinkIdentity({
        provider: provider.name as any,
      });

      if (error) {
        throw error;
      }

      toast.success(`${provider.displayName} disconnected successfully`);
      await fetchConnectedProviders();
    } catch (error: any) {
      console.error(`Error disconnecting ${provider.displayName}:`, error);
      toast.error(`Failed to disconnect ${provider.displayName}: ${error.message}`);
    } finally {
      setDisconnecting(null);
    }
  };

  const getProviderStatus = (providerId: string) => {
    return connectedProviders.some(cp => cp.provider === providerId);
  };

  const getConnectedProvider = (providerId: string) => {
    return connectedProviders.find(cp => cp.provider === providerId);
  };

  const filterProvidersByCategory = (category: string) => {
    return OAUTH_PROVIDERS.filter(provider => provider.category === category);
  };

  // AI Models handlers
  const handleToggleApiKeyVisibility = (id: string) => {
    setShowApiKeyState(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleAddIntegration = (integration: { provider: string; model: string; apiKey: string }) => {
    const newIntegration = {
      id: `integration_${Date.now()}`,
      ...integration,
      status: "active",
      connectedAt: new Date().toISOString(),
    };
    setAiIntegrations(prev => [...prev, newIntegration]);
    toast.success(`${integration.provider} integration added successfully`);
  };

  const handleUpdateIntegrationStatus = (id: string, status: string) => {
    setAiIntegrations(prev => 
      prev.map(integration => 
        integration.id === id ? { ...integration, status } : integration
      )
    );
    toast.success("Integration status updated");
  };

  const handleDeleteIntegration = (id: string) => {
    setAiIntegrations(prev => prev.filter(integration => integration.id !== id));
    toast.success("Integration deleted successfully");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <IconRefresh className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground">
            Connect your accounts and services to enhance your workflow
          </p>
        </div>
        <Button variant="outline" onClick={fetchConnectedProviders}>
          <IconRefresh className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Connection Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconShield className="h-5 w-5" />
            Connection Overview
          </CardTitle>
          <CardDescription>
            {connectedProviders.length} of {OAUTH_PROVIDERS.length} available integrations connected
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {OAUTH_PROVIDERS.map((provider) => {
              const isConnected = getProviderStatus(provider.id);
              const Icon = provider.icon;
              
              return (
                <Badge
                  key={provider.id}
                  variant={isConnected ? "default" : "secondary"}
                  className="flex items-center gap-1"
                >
                  <Icon className="h-3 w-3" />
                  {provider.displayName}
                  {isConnected ? (
                    <IconCheck className="h-3 w-3" />
                  ) : (
                    <IconX className="h-3 w-3" />
                  )}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Health Monitor */}
      <ProviderHealthMonitor connectedProviders={connectedProviders} />

      <Tabs defaultValue="oauth" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="oauth" className="flex items-center gap-2">
            <IconShield className="h-4 w-4" />
            OAuth & Auth
          </TabsTrigger>
          <TabsTrigger value="ai-models" className="flex items-center gap-2">
            <IconDatabase className="h-4 w-4" />
            AI Models
          </TabsTrigger>
          <TabsTrigger value="development" className="flex items-center gap-2">
            <IconPlug className="h-4 w-4" />
            Development
          </TabsTrigger>
          <TabsTrigger value="communication" className="flex items-center gap-2">
            <IconKey className="h-4 w-4" />
            Communication
          </TabsTrigger>
          <TabsTrigger value="business" className="flex items-center gap-2">
            <IconCloudDownload className="h-4 w-4" />
            Business
          </TabsTrigger>
        </TabsList>

        {/* OAuth & Auth Tab */}
        <TabsContent value="oauth" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OAUTH_PROVIDERS.filter(p => p.category === "authentication").map((provider) => {
                const isConnected = getProviderStatus(provider.id);
                const connectedProvider = getConnectedProvider(provider.id);
                const Icon = provider.icon;
                const isConnectingThis = connecting === provider.id;
                const isDisconnectingThis = disconnecting === provider.id;

                return (
                  <Card key={provider.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${provider.color}`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{provider.displayName}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {isConnected ? (
                                <Badge variant="default" className="text-xs">
                                  <IconCheck className="h-3 w-3 mr-1" />
                                  Connected
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  <IconX className="h-3 w-3 mr-1" />
                                  Not Connected
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {provider.description}
                      </p>

                      {isConnected && connectedProvider && (
                        <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                          <div className="text-xs text-muted-foreground">
                            Connected: {new Date(connectedProvider.created_at).toLocaleDateString()}
                          </div>
                          {connectedProvider.identity_data?.email && (
                            <div className="text-xs text-muted-foreground">
                              Email: {connectedProvider.identity_data.email}
                            </div>
                          )}
                          {connectedProvider.identity_data?.preferred_username && (
                            <div className="text-xs text-muted-foreground">
                              Username: {connectedProvider.identity_data.preferred_username}
                            </div>
                          )}
                        </div>
                      )}

                      {provider.scopes && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground">
                            Permissions:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {provider.scopes.map((scope) => (
                              <Badge key={scope} variant="outline" className="text-xs">
                                {scope}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Separator />

                      <div className="flex gap-2">
                        {isConnected ? (
                          provider.supportsUnlink && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisconnect(provider)}
                              disabled={isDisconnectingThis}
                              className="flex-1"
                            >
                              {isDisconnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Disconnecting...
                                </>
                              ) : (
                                <>
                                  <IconX className="h-4 w-4 mr-2" />
                                  Disconnect
                                </>
                              )}
                            </Button>
                          )
                        ) : (
                          <>
                            <Button
                              onClick={() => handleConnect(provider)}
                              disabled={isConnectingThis}
                              className="flex-1"
                            >
                              {isConnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Icon className="h-4 w-4 mr-2" />
                                  Connect
                                </>
                              )}
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <IconHelp className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <ProviderSetupGuide provider={provider.id} />
                              </DialogContent>
                            </Dialog>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </TabsContent>

        {/* AI Models Tab */}
        <TabsContent value="ai-models" className="space-y-4">
          <IntegrationsTab
            integrations={aiIntegrations}
            showApiKeyState={showApiKeyState}
            onToggleApiKeyVisibility={handleToggleApiKeyVisibility}
            onAddIntegration={handleAddIntegration}
            onUpdateIntegrationStatus={handleUpdateIntegrationStatus}
            onDeleteIntegration={handleDeleteIntegration}
          />
        </TabsContent>

        {/* Development Tab */}
        <TabsContent value="development" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OAUTH_PROVIDERS.filter(p => p.category === "development").map((provider) => {
                const isConnected = getProviderStatus(provider.id);
                const connectedProvider = getConnectedProvider(provider.id);
                const Icon = provider.icon;
                const isConnectingThis = connecting === provider.id;
                const isDisconnectingThis = disconnecting === provider.id;

                return (
                  <Card key={provider.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${provider.color}`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{provider.displayName}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {isConnected ? (
                                <Badge variant="default" className="text-xs">
                                  <IconCheck className="h-3 w-3 mr-1" />
                                  Connected
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  <IconX className="h-3 w-3 mr-1" />
                                  Not Connected
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {provider.description}
                      </p>

                      {isConnected && connectedProvider && (
                        <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                          <div className="text-xs text-muted-foreground">
                            Connected: {new Date(connectedProvider.created_at).toLocaleDateString()}
                          </div>
                          {connectedProvider.identity_data?.email && (
                            <div className="text-xs text-muted-foreground">
                              Email: {connectedProvider.identity_data.email}
                            </div>
                          )}
                          {connectedProvider.identity_data?.preferred_username && (
                            <div className="text-xs text-muted-foreground">
                              Username: {connectedProvider.identity_data.preferred_username}
                            </div>
                          )}
                        </div>
                      )}

                      {provider.scopes && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground">
                            Permissions:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {provider.scopes.map((scope) => (
                              <Badge key={scope} variant="outline" className="text-xs">
                                {scope}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Separator />

                      <div className="flex gap-2">
                        {isConnected ? (
                          provider.supportsUnlink && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisconnect(provider)}
                              disabled={isDisconnectingThis}
                              className="flex-1"
                            >
                              {isDisconnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Disconnecting...
                                </>
                              ) : (
                                <>
                                  <IconX className="h-4 w-4 mr-2" />
                                  Disconnect
                                </>
                              )}
                            </Button>
                          )
                        ) : (
                          <>
                            <Button
                              onClick={() => handleConnect(provider)}
                              disabled={isConnectingThis}
                              className="flex-1"
                            >
                              {isConnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Icon className="h-4 w-4 mr-2" />
                                  Connect
                                </>
                              )}
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <IconHelp className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <ProviderSetupGuide provider={provider.id} />
                              </DialogContent>
                            </Dialog>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </TabsContent>

        {/* Communication Tab */}
        <TabsContent value="communication" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OAUTH_PROVIDERS.filter(p => p.category === "communication").map((provider) => {
                const isConnected = getProviderStatus(provider.id);
                const connectedProvider = getConnectedProvider(provider.id);
                const Icon = provider.icon;
                const isConnectingThis = connecting === provider.id;
                const isDisconnectingThis = disconnecting === provider.id;

                return (
                  <Card key={provider.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${provider.color}`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{provider.displayName}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {isConnected ? (
                                <Badge variant="default" className="text-xs">
                                  <IconCheck className="h-3 w-3 mr-1" />
                                  Connected
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  <IconX className="h-3 w-3 mr-1" />
                                  Not Connected
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {provider.description}
                      </p>

                      {isConnected && connectedProvider && (
                        <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                          <div className="text-xs text-muted-foreground">
                            Connected: {new Date(connectedProvider.created_at).toLocaleDateString()}
                          </div>
                          {connectedProvider.identity_data?.email && (
                            <div className="text-xs text-muted-foreground">
                              Email: {connectedProvider.identity_data.email}
                            </div>
                          )}
                          {connectedProvider.identity_data?.preferred_username && (
                            <div className="text-xs text-muted-foreground">
                              Username: {connectedProvider.identity_data.preferred_username}
                            </div>
                          )}
                        </div>
                      )}

                      {provider.scopes && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground">
                            Permissions:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {provider.scopes.map((scope) => (
                              <Badge key={scope} variant="outline" className="text-xs">
                                {scope}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Separator />

                      <div className="flex gap-2">
                        {isConnected ? (
                          provider.supportsUnlink && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisconnect(provider)}
                              disabled={isDisconnectingThis}
                              className="flex-1"
                            >
                              {isDisconnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Disconnecting...
                                </>
                              ) : (
                                <>
                                  <IconX className="h-4 w-4 mr-2" />
                                  Disconnect
                                </>
                              )}
                            </Button>
                          )
                        ) : (
                          <>
                            <Button
                              onClick={() => handleConnect(provider)}
                              disabled={isConnectingThis}
                              className="flex-1"
                            >
                              {isConnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Icon className="h-4 w-4 mr-2" />
                                  Connect
                                </>
                              )}
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <IconHelp className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <ProviderSetupGuide provider={provider.id} />
                              </DialogContent>
                            </Dialog>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </TabsContent>

        {/* Business Tab */}
        <TabsContent value="business" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OAUTH_PROVIDERS.filter(p => p.category === "business").map((provider) => {
                const isConnected = getProviderStatus(provider.id);
                const connectedProvider = getConnectedProvider(provider.id);
                const Icon = provider.icon;
                const isConnectingThis = connecting === provider.id;
                const isDisconnectingThis = disconnecting === provider.id;

                return (
                  <Card key={provider.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${provider.color}`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{provider.displayName}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {isConnected ? (
                                <Badge variant="default" className="text-xs">
                                  <IconCheck className="h-3 w-3 mr-1" />
                                  Connected
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  <IconX className="h-3 w-3 mr-1" />
                                  Not Connected
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {provider.description}
                      </p>

                      {isConnected && connectedProvider && (
                        <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                          <div className="text-xs text-muted-foreground">
                            Connected: {new Date(connectedProvider.created_at).toLocaleDateString()}
                          </div>
                          {connectedProvider.identity_data?.email && (
                            <div className="text-xs text-muted-foreground">
                              Email: {connectedProvider.identity_data.email}
                            </div>
                          )}
                          {connectedProvider.identity_data?.preferred_username && (
                            <div className="text-xs text-muted-foreground">
                              Username: {connectedProvider.identity_data.preferred_username}
                            </div>
                          )}
                        </div>
                      )}

                      {provider.scopes && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground">
                            Permissions:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {provider.scopes.map((scope) => (
                              <Badge key={scope} variant="outline" className="text-xs">
                                {scope}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Separator />

                      <div className="flex gap-2">
                        {isConnected ? (
                          provider.supportsUnlink && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisconnect(provider)}
                              disabled={isDisconnectingThis}
                              className="flex-1"
                            >
                              {isDisconnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Disconnecting...
                                </>
                              ) : (
                                <>
                                  <IconX className="h-4 w-4 mr-2" />
                                  Disconnect
                                </>
                              )}
                            </Button>
                          )
                        ) : (
                          <>
                            <Button
                              onClick={() => handleConnect(provider)}
                              disabled={isConnectingThis}
                              className="flex-1"
                            >
                              {isConnectingThis ? (
                                <>
                                  <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Icon className="h-4 w-4 mr-2" />
                                  Connect
                                </>
                              )}
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <IconHelp className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <ProviderSetupGuide provider={provider.id} />
                              </DialogContent>
                            </Dialog>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
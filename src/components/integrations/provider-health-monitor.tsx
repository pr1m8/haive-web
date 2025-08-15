"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Progress } from "@haive/ui"
import {
  IconCheck,
  IconX,
  IconRefresh,
  IconClock,
  IconAlertTriangle,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react";
import { toast } from "sonner";

interface ProviderHealth {
  provider: string;
  status: "healthy" | "warning" | "error" | "unknown";
  lastCheck: Date;
  responseTime?: number;
  errorMessage?: string;
  tokenExpiry?: Date;
  scopes?: string[];
}

interface HealthMonitorProps {
  connectedProviders: Array<{
    id: string;
    provider: string;
    identity_data: any;
    created_at: string;
  }>;
}

export function ProviderHealthMonitor({ connectedProviders }: HealthMonitorProps) {
  const [healthStatus, setHealthStatus] = useState<ProviderHealth[]>([]);
  const [checking, setChecking] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const checkProviderHealth = async (providerName: string): Promise<ProviderHealth> => {
    const startTime = Date.now();
    
    try {
      const supabase = createClient();
      
      // Get current session to check for provider tokens
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        return {
          provider: providerName,
          status: "error",
          lastCheck: new Date(),
          errorMessage: "No active session found",
        };
      }

      // Check if we have a provider token for this provider
      const providerToken = session.provider_token;
      const providerRefreshToken = session.provider_refresh_token;
      
      if (!providerToken) {
        return {
          provider: providerName,
          status: "warning",
          lastCheck: new Date(),
          errorMessage: "No provider token available",
        };
      }

      // Test provider-specific API endpoints
      let apiTestResult: { success: boolean; error?: string; scopes?: string[] } = { success: false };
      
      switch (providerName) {
        case "github":
          apiTestResult = await testGitHubAPI(providerToken);
          break;
        case "google":
          apiTestResult = await testGoogleAPI(providerToken);
          break;
        case "discord":
          apiTestResult = await testDiscordAPI(providerToken);
          break;
        default:
          // For providers without specific API tests, assume healthy if token exists
          apiTestResult = { success: true };
      }

      const responseTime = Date.now() - startTime;

      if (apiTestResult.success) {
        return {
          provider: providerName,
          status: "healthy",
          lastCheck: new Date(),
          responseTime,
          scopes: apiTestResult.scopes,
        };
      } else {
        return {
          provider: providerName,
          status: "error",
          lastCheck: new Date(),
          responseTime,
          errorMessage: apiTestResult.error || "API test failed",
        };
      }
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      return {
        provider: providerName,
        status: "error",
        lastCheck: new Date(),
        responseTime,
        errorMessage: error.message || "Health check failed",
      };
    }
  };

  const testGitHubAPI = async (token: string): Promise<{ success: boolean; error?: string; scopes?: string[] }> => {
    try {
      const response = await fetch("https://api.github.com/user", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/vnd.github.v3+json",
        },
      });

      if (response.ok) {
        // Check scopes from response headers
        const scopes = response.headers.get("x-oauth-scopes")?.split(", ") || [];
        return { success: true, scopes };
      } else {
        const errorData = await response.json();
        return { 
          success: false, 
          error: `GitHub API error: ${response.status} ${errorData.message || response.statusText}` 
        };
      }
    } catch (error: any) {
      return { success: false, error: `GitHub API test failed: ${error.message}` };
    }
  };

  const testGoogleAPI = async (token: string): Promise<{ success: boolean; error?: string; scopes?: string[] }> => {
    try {
      const response = await fetch("https://www.googleapis.com/oauth2/v1/userinfo", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return { success: true };
      } else {
        const errorData = await response.json();
        return { 
          success: false, 
          error: `Google API error: ${response.status} ${errorData.error_description || response.statusText}` 
        };
      }
    } catch (error: any) {
      return { success: false, error: `Google API test failed: ${error.message}` };
    }
  };

  const testDiscordAPI = async (token: string): Promise<{ success: boolean; error?: string; scopes?: string[] }> => {
    try {
      const response = await fetch("https://discord.com/api/users/@me", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        return { success: true };
      } else {
        const errorData = await response.json();
        return { 
          success: false, 
          error: `Discord API error: ${response.status} ${errorData.message || response.statusText}` 
        };
      }
    } catch (error: any) {
      return { success: false, error: `Discord API test failed: ${error.message}` };
    }
  };

  const runHealthChecks = async () => {
    if (connectedProviders.length === 0) {
      setHealthStatus([]);
      return;
    }

    setChecking(true);
    
    try {
      const healthPromises = connectedProviders.map(provider => 
        checkProviderHealth(provider.provider)
      );
      
      const results = await Promise.all(healthPromises);
      setHealthStatus(results);
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Error running health checks:", error);
      toast.error("Failed to run health checks");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (connectedProviders.length > 0) {
      runHealthChecks();
    }
  }, [connectedProviders]);

  const getStatusIcon = (status: ProviderHealth["status"]) => {
    switch (status) {
      case "healthy":
        return <IconCheck className="h-4 w-4 text-green-500" />;
      case "warning":
        return <IconAlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "error":
        return <IconX className="h-4 w-4 text-red-500" />;
      default:
        return <IconClock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: ProviderHealth["status"]) => {
    switch (status) {
      case "healthy":
        return <Badge variant="default" className="bg-green-500">Healthy</Badge>;
      case "warning":
        return <Badge variant="default" className="bg-yellow-500">Warning</Badge>;
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getOverallHealth = () => {
    if (healthStatus.length === 0) return { status: "unknown", percentage: 0 };
    
    const healthyCount = healthStatus.filter(h => h.status === "healthy").length;
    const percentage = (healthyCount / healthStatus.length) * 100;
    
    if (percentage === 100) return { status: "healthy", percentage };
    if (percentage >= 75) return { status: "warning", percentage };
    return { status: "error", percentage };
  };

  const overall = getOverallHealth();

  if (connectedProviders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconWifiOff className="h-5 w-5" />
            Integration Health
          </CardTitle>
          <CardDescription>
            No integrations connected to monitor
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IconWifi className="h-5 w-5" />
              Integration Health
            </CardTitle>
            <CardDescription>
              Monitor the status and performance of your connected integrations
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={runHealthChecks}
            disabled={checking}
          >
            {checking ? (
              <>
                <IconRefresh className="h-4 w-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <IconRefresh className="h-4 w-4 mr-2" />
                Refresh
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Health Summary */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Overall Health</span>
            {getStatusBadge(overall.status as any)}
          </div>
          <Progress value={overall.percentage} className="h-2" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{Math.round(overall.percentage)}% healthy</span>
            {lastUpdate && (
              <span>Last checked: {lastUpdate.toLocaleTimeString()}</span>
            )}
          </div>
        </div>

        {/* Individual Provider Status */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Provider Status</h4>
          {healthStatus.map((health) => (
            <div
              key={health.provider}
              className="flex items-center justify-between p-3 border rounded-lg"
            >
              <div className="flex items-center gap-3">
                {getStatusIcon(health.status)}
                <div>
                  <div className="font-medium capitalize">{health.provider}</div>
                  <div className="text-xs text-muted-foreground">
                    {health.responseTime && `${health.responseTime}ms response time`}
                  </div>
                </div>
              </div>
              <div className="text-right">
                {getStatusBadge(health.status)}
                {health.errorMessage && (
                  <div className="text-xs text-red-500 mt-1 max-w-xs truncate">
                    {health.errorMessage}
                  </div>
                )}
                {health.scopes && health.scopes.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Scopes: {health.scopes.join(", ")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
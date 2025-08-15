"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@haive/ui"

interface Log {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  details?: Record<string, any>;
}

interface LogsTabProps {
  logs: Log[];
}

export function LogsTab({ logs }: LogsTabProps) {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case "ERROR":
        return "text-red-500";
      case "WARNING":
        return "text-amber-500";
      case "INFO":
        return "text-blue-500";
      case "DEBUG":
        return "text-gray-500";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Agent Logs</CardTitle>
      </CardHeader>
      <CardContent>
        {logs.length > 0 ? (
          <div className="space-y-3 overflow-auto max-h-60">
            {logs.map((log: Log, index: number) => (
              <div
                key={log.id || index}
                className="py-2 border-b border-border/40 last:border-0"
              >
                <div className="flex justify-between text-sm">
                  <span
                    className={`font-medium ${getLogLevelColor(log.level)}`}
                  >
                    {log.level}
                  </span>
                  <span className="text-muted-foreground">
                    {formatTime(log.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-sm">{log.message}</p>
                {log.details && (
                  <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            No logs available
          </div>
        )}
      </CardContent>
    </Card>
  );
}

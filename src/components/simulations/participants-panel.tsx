"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Progress } from "@haive/ui"
import { IconTrophy } from "@tabler/icons-react";

interface Participant {
  id: string;
  agent_id: string;
  agent_name: string;
  agent_type: string;
  status: string;
  current_score?: number;
  current_returns?: number;
  timeRemaining?: string;
  rating?: number;
  strategy?: string;
}

interface ParticipantsPanelProps {
  participants: Participant[];
  engineId: string;
}

export function ParticipantsPanel({
  participants,
  engineId,
}: ParticipantsPanelProps) {
  const getAgentStatusVariant = (
    status: string,
  ): "default" | "outline" | "secondary" | "destructive" | null => {
    switch (status.toLowerCase()) {
      case "active":
        return "default";
      case "pending":
        return "secondary";
      case "error":
        return "destructive";
      default:
        return null;
    }
  };

  // Sort participants by performance
  const sortedParticipants = [...participants].sort((a, b) => {
    if (engineId === "chess-engine") {
      return (b.current_score || 0) - (a.current_score || 0);
    } else {
      return (b.current_returns || 0) - (a.current_returns || 0);
    }
  });

  // Find top performer
  const topPerformer = sortedParticipants[0];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Top Participants</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          {sortedParticipants.slice(0, 3).map((participant, index) => (
            <div
              key={participant.id}
              className="flex flex-col rounded-lg border p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {index === 0 && (
                    <IconTrophy className="h-4 w-4 text-amber-500" />
                  )}
                  <div className="font-medium">{participant.agent_name}</div>
                  <Badge
                    variant={
                      getAgentStatusVariant(participant.status) || "outline"
                    }
                  >
                    {participant.status}
                  </Badge>
                </div>
                <div className="text-right">
                  {engineId === "chess-engine" ? (
                    <div>
                      <p className="text-sm font-medium">
                        Score: {participant.current_score || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Rating: {participant.rating || "N/A"}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium">
                        Returns: {participant.current_returns || 0}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Strategy: {participant.strategy || "N/A"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {engineId === "trading-sim" &&
                participant.current_returns !== undefined && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Performance</span>
                      <span>{participant.current_returns}%</span>
                    </div>
                    <Progress
                      value={Math.min(
                        100,
                        Math.abs(participant.current_returns) * 5,
                      )}
                      className="h-1.5"
                    />
                  </div>
                )}

              {engineId === "chess-engine" && participant.timeRemaining && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Time Remaining</span>
                    <span>{participant.timeRemaining}</span>
                  </div>
                </div>
              )}
            </div>
          ))}

          {participants.length === 0 && (
            <div className="p-8 text-center border rounded-lg">
              <p className="text-muted-foreground">No participants available</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

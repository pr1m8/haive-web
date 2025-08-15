"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@haive/ui"
import { Badge } from "@haive/ui"

interface Participant {
  id: string;
  agent_id: string;
  agent_name: string;
  agent_type: string;
  status: string;
  current_score?: number;
  current_returns?: number;
  timeRemaining?: string;
}

interface ParticipantsTabProps {
  participants: Participant[];
  engineId: string;
}

export function ParticipantsTab({
  participants,
  engineId,
}: ParticipantsTabProps) {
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

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Participants</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2 font-medium text-sm">Agent</th>
                <th className="text-left p-2 font-medium text-sm">Type</th>
                <th className="text-left p-2 font-medium text-sm">Score</th>
                <th className="text-left p-2 font-medium text-sm">Returns</th>
                {engineId === "chess-engine" && (
                  <th className="text-left p-2 font-medium text-sm">Time</th>
                )}
                <th className="text-left p-2 font-medium text-sm">Status</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((participant: Participant, index: number) => (
                <tr key={participant.id} className="border-b">
                  <td className="py-2.5 pl-2">
                    <div className="font-medium flex items-center">
                      {index + 1}. {participant.agent_name}
                    </div>
                  </td>
                  <td>{participant.agent_type}</td>
                  <td>{participant.current_score ?? 0}</td>
                  <td>{participant.current_returns ?? 0}%</td>
                  {engineId === "chess-engine" && (
                    <td>{participant.timeRemaining || "N/A"}</td>
                  )}
                  <td>
                    <Badge
                      variant={
                        getAgentStatusVariant(participant.status) || "outline"
                      }
                    >
                      {participant.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

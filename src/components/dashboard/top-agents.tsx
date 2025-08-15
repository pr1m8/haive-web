import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { IconTrophy, IconArrowUpRight } from "@tabler/icons-react";

export interface Agent {
  name: string;
  creator: string;
  score: number;
  benchmark: string;
}

interface TopAgentsProps {
  agents: Agent[];
}

export function TopAgents({ agents }: TopAgentsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconTrophy size={20} className="text-amber-500" />
          <span>Top Performing Agents</span>
        </CardTitle>
        <CardDescription>Current leaders across all benchmarks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {agents.map((agent, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-primary/10 p-2 text-primary w-8 h-8 flex items-center justify-center">
                  {i + 1}
                </div>
                <div>
                  <p className="font-medium">{agent.name}</p>
                  <p className="text-xs text-muted-foreground">
                    by {agent.creator}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm font-medium">{agent.score}%</div>
                <Badge variant="outline" className="text-xs">
                  {agent.benchmark}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm" className="w-full gap-2">
          <span>View All Agent Leaderboards</span>
          <IconArrowUpRight size={14} />
        </Button>
      </CardFooter>
    </Card>
  );
}

"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@haive/ui"
import { Switch } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  IconLayoutGrid,
  IconSettings,
  IconHistory,
  IconPlayerSkipForward,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlayerTrackNext,
  IconClock,
} from "@tabler/icons-react";

interface SimulationViewProps {
  instance: {
    currentTurn?: number;
    currentStep?: number;
    startedAt: string;
    status: string;
    boardState?: {
      fen: string;
    };
  };
  engineId: string;
}

export function SimulationView({ instance, engineId }: SimulationViewProps) {
  return (
    <Card className="border-2">
      <CardHeader className="pb-0">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2">
            <IconLayoutGrid size={18} />
            <span>Simulation View</span>
          </CardTitle>
          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-2">
              <Switch id="developer-mode" />
              <label htmlFor="developer-mode" className="text-sm">
                Developer Mode
              </label>
            </div>
            <Button variant="ghost" size="icon">
              <IconSettings size={18} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {engineId === "chess-engine" ? (
          // Chess visualization
          <div className="aspect-square max-h-[500px] w-full bg-muted rounded-md flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">
                Chess Board Visualization
              </p>
              <p className="font-mono text-xs">{instance.boardState?.fen}</p>
            </div>
          </div>
        ) : (
          // Generic visualization
          <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
            <p className="text-muted-foreground">Simulation Visualization</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4">
        <div className="w-full flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="text-muted-foreground">Current Turn:</span>
              <span className="ml-2 font-medium">
                {instance.currentTurn || instance.currentStep}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Started:</span>
              <span className="ml-2 font-medium">
                {new Date(instance.startedAt).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm">
              <IconHistory size={16} />
            </Button>
            <Button variant="outline" size="sm">
              <IconPlayerSkipForward size={16} className="rotate-180" />
            </Button>
            <Button size="sm">
              {instance.status === "running" ? (
                <IconPlayerPause size={16} />
              ) : (
                <IconPlayerPlay size={16} />
              )}
            </Button>
            <Button variant="outline" size="sm">
              <IconPlayerSkipForward size={16} />
            </Button>
            <Button variant="outline" size="sm">
              <IconPlayerTrackNext size={16} />
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}

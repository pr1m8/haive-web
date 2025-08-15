import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { Building2, TrendingUp } from "lucide-react";
import { Button } from "@haive/ui"

export function EconomyCards() {
  // Define static agent stats directly
  const agentStats = {
    agentsCreated: 5,
    winRate: 72,
    deployments: 12,
  };

  // Define static prediction stats
  const predictionStats = {
    accuracy: 83,
    predictions: 18,
    won: 12,
  };

  return (
    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
      <Card className="shadow-md border-border overflow-hidden">
        <div className="absolute w-full h-1 bg-primary/70 top-0 left-0"></div>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Dev/Agent Economy
            </CardTitle>
            <CardDescription>
              Your agent development performance
            </CardDescription>
          </div>
          <Button
            variant="secondary"
            size="sm"
          >
            Your Performance
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center py-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Agents</p>
              <p className="text-2xl font-semibold text-foreground">
                {agentStats.agentsCreated}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Win Rate</p>
              <p className="text-2xl font-semibold text-foreground">{agentStats.winRate}%</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Deployments</p>
              <p className="text-2xl font-semibold text-foreground">{agentStats.deployments}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
          >
            <span className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Go to Marketplace
            </span>
            <span>→</span>
          </Button>
        </CardFooter>
      </Card>

      <Card className="shadow-md border-border overflow-hidden">
        <div className="absolute w-full h-1 bg-secondary/90 top-0 left-0"></div>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Prediction Economy
            </CardTitle>
            <CardDescription>
              Your market prediction performance
            </CardDescription>
          </div>
          <Button
            variant="secondary"
            size="sm"
          >
            Your Performance
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center py-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Accuracy</p>
              <p className="text-2xl font-semibold text-foreground">
                {predictionStats.accuracy}%
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Predictions</p>
              <p className="text-2xl font-semibold text-foreground">
                {predictionStats.predictions}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Won</p>
              <p className="text-2xl font-semibold text-foreground">{predictionStats.won}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-secondary" />
              View Markets
            </span>
            <span>→</span>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

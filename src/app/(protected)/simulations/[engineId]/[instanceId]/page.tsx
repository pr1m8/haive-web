import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import { Button } from "@haive/ui"
import { Badge } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Separator } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Progress } from "@haive/ui"
import Link from "next/link";
import {
  IconChevronLeft,
  IconPlayerPause,
  IconPlayerPlay,
  IconRefresh,
  IconDownload,
  IconReport,
  IconEye,
  IconClock,
  IconActivity,
  IconSettings,
  IconCode,
  IconUsers,
  IconChartLine,
  IconMessages,
  IconHourglass,
} from "@tabler/icons-react";
import { getUser } from "@/lib/auth";
import {
  fetchSimulationInstance,
  fetchSimulationParticipants,
  fetchSimulationLogs,
} from "@/utils/supabase/simulations-api";
import {
  pauseSimulation,
  resumeSimulation,
  viewSimulation,
} from "@/app/actions/simulations";

// Add TypeScript interfaces for the data types
interface SimulationMove {
  id: string;
  notation: string;
  timestamp: string;
  player: string;
  piece?: string;
  position?: string;
}

interface SimulationLog {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  details?: any;
  simulation_id: string;
}

interface SimulationParticipant {
  id: string;
  simulation_id: string;
  agent_id: string;
  status: string;
  settings?: any;
  created_at: string;
  agent_name?: string;
  agent_type?: string;
  current_score?: number;
  current_returns?: number;
  timeRemaining?: string;
}

// Mock function to get instance data - would be replaced with actual data fetching
const getInstanceData = (engineId: string, instanceId: string) => {
  // For demonstration purposes only
  return {
    id: instanceId,
    name:
      engineId === "chess-engine"
        ? "Grandmaster Challenge #42"
        : "Bull Market Trading Simulation",
    description:
      engineId === "chess-engine"
        ? "Testing the performance of GrandMaster GPT against DeepChess RL in a classical time control format"
        : "Evaluating trading agent performance in a simulated bull market scenario",
    status: "running", // possible values: queued, running, paused, completed, failed
    progress: 42,
    createdAt: "2024-06-15T14:30:00Z",
    startedAt: "2024-06-15T14:35:00Z",
    estimatedCompletionTime: "2024-06-15T15:15:00Z",
    createdBy: "user123",
    visibility: "public",
    engineId: engineId,
    engineName:
      engineId === "chess-engine" ? "Chess Engine" : "Trading Simulator",
    engineVersion: engineId === "chess-engine" ? "2.1.0" : "1.3.5",
    configuration:
      engineId === "chess-engine"
        ? {
            time_control: "Classical (30 min)",
            opening_book: "Champions",
            board_size: "Standard (8x8)",
            variant: "Standard",
            analysis: true,
            elo_tracking: true,
          }
        : {
            market_scenario: "Bull Market",
            trading_period: "1 Week",
            starting_capital: "$100,000",
            asset_classes: "Stocks Only",
            transaction_costs: true,
            real_time_data: false,
          },
    participants:
      engineId === "chess-engine"
        ? [
            {
              id: "agent-3",
              name: "GrandMaster GPT",
              type: "premium",
              description:
                "GPT-based chess agent with grandmaster level strategies",
              rating: 2920,
              currentScore: 0,
            },
            {
              id: "agent-2",
              name: "DeepChess RL",
              type: "standard",
              description: "Reinforcement learning based chess agent",
              rating: 2780,
              currentScore: 0,
            },
          ]
        : [
            {
              id: "agent-6",
              name: "TradingMaster AI",
              type: "premium",
              description:
                "Advanced trading agent focusing on momentum strategies",
              strategy: "Momentum",
              currentReturns: 8.4,
            },
            {
              id: "agent-7",
              name: "ValueInvestor Bot",
              type: "standard",
              description:
                "Trading agent implementing value investing principles",
              strategy: "Value",
              currentReturns: 6.2,
            },
            {
              id: "agent-8",
              name: "QuantStrategy",
              type: "premium",
              description: "Quantitative analysis based trading agent",
              strategy: "Statistical Arbitrage",
              currentReturns: 9.1,
            },
          ],
    metrics:
      engineId === "chess-engine"
        ? {
            totalMoves: 28,
            averageMoveTime: "42 seconds",
            material: { white: 39, black: 39 },
            positionEvaluation: "+0.2",
            gamePhase: "Middlegame",
          }
        : {
            totalTrades: 124,
            averageTradeSize: "$5,432",
            topPerformer: "AAPL",
            worstPerformer: "META",
            marketReturn: 5.2,
            benchmarkReturn: 4.8,
          },
    logs: [
      {
        timestamp: "2024-06-15T14:35:23Z",
        level: "INFO",
        message: "Simulation initialized",
      },
      {
        timestamp: "2024-06-15T14:35:24Z",
        level: "INFO",
        message: "Loading agents",
      },
      {
        timestamp: "2024-06-15T14:35:30Z",
        level: "INFO",
        message:
          engineId === "chess-engine"
            ? "Starting chess match"
            : "Starting market simulation",
      },
      {
        timestamp: "2024-06-15T14:40:12Z",
        level: "INFO",
        message:
          engineId === "chess-engine"
            ? "White played e4"
            : "Agent TradingMaster AI purchased 100 shares of AAPL",
      },
      {
        timestamp: "2024-06-15T14:41:05Z",
        level: "INFO",
        message:
          engineId === "chess-engine"
            ? "Black played c5 (Sicilian Defense)"
            : "Agent ValueInvestor Bot purchased 200 shares of MSFT",
      },
      {
        timestamp: "2024-06-15T14:45:28Z",
        level: "WARNING",
        message:
          engineId === "chess-engine"
            ? "Agent GrandMaster GPT approaching time pressure"
            : "High volatility detected in tech sector",
      },
    ],
    market:
      engineId === "chess-engine"
        ? {
            question: "Which agent will win this chess match?",
            options: [
              {
                id: "agent-3-win",
                name: "GrandMaster GPT wins",
                probability: 0.48,
                price: 0.48,
              },
              {
                id: "agent-2-win",
                name: "DeepChess RL wins",
                probability: 0.42,
                price: 0.42,
              },
              { id: "draw", name: "Draw", probability: 0.1, price: 0.1 },
            ],
            totalVolume: 1540,
            liquidityPool: 2500,
            participants: 24,
          }
        : {
            question: "Which agent will achieve the highest returns?",
            options: [
              {
                id: "agent-6-best",
                name: "TradingMaster AI highest returns",
                probability: 0.34,
                price: 0.34,
              },
              {
                id: "agent-7-best",
                name: "ValueInvestor Bot highest returns",
                probability: 0.24,
                price: 0.24,
              },
              {
                id: "agent-8-best",
                name: "QuantStrategy highest returns",
                probability: 0.42,
                price: 0.42,
              },
            ],
            totalVolume: 3280,
            liquidityPool: 5000,
            participants: 42,
          },
  };
};

// Helper function to format date/time
const formatDateTime = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// Function to calculate remaining time
const getRemainingTime = (endTime: string) => {
  const end = new Date(endTime).getTime();
  const now = new Date().getTime();
  const diff = end - now;

  if (diff <= 0) return "Completing soon";

  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 60) return `~${minutes} minutes remaining`;

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `~${hours}h ${mins}m remaining`;
};

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = () => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "running":
        return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
      case "queued":
        return "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20";
      case "paused":
        return "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20";
      case "failed":
        return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case "completed":
        return <IconCheck className="h-3.5 w-3.5 mr-1" />;
      case "running":
        return <IconActivity className="h-3.5 w-3.5 mr-1" />;
      case "queued":
        return <IconHourglass className="h-3.5 w-3.5 mr-1" />;
      case "paused":
        return <IconPlayerPause className="h-3.5 w-3.5 mr-1" />;
      case "failed":
        return <IconAlertTriangle className="h-3.5 w-3.5 mr-1" />;
      default:
        return null;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${getStatusColor()} flex items-center`}
    >
      {getStatusIcon()}
      <span className="capitalize">{status}</span>
    </Badge>
  );
};

// Icons used for simulation status badges
import { IconCheck, IconAlertTriangle } from "@tabler/icons-react";

// Helper functions for formatting
function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString();
}

function getLogLevelColor(level: string): string {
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
}

function getAgentStatusVariant(
  status: string,
): "default" | "outline" | "secondary" | "destructive" | "success" {
  switch (status) {
    case "active":
      return "success";
    case "pending":
      return "secondary";
    case "error":
      return "destructive";
    default:
      return "outline";
  }
}

export default async function SimulationInstancePage({
  params,
}: {
  params: Promise<{ engineId: string; instanceId: string }>;
}) {
  const user = await getUser();
  if (!user) {
    redirect("/login?next=/simulations");
  }

  const resolvedParams = await params;

  // Fetch simulation instance data
  const instance = await fetchSimulationInstance(resolvedParams.instanceId);
  if (!instance) {
    notFound();
  }

  // Fetch participants
  const participants = await fetchSimulationParticipants(resolvedParams.instanceId);

  // Fetch logs
  const logs = await fetchSimulationLogs(resolvedParams.instanceId, 10);

  // Record view
  await viewSimulation(resolvedParams.instanceId);

  // Function to create action with confirmation
  const createActionForm = (
    action: (formData: FormData) => Promise<void>,
    confirmationMessage: string,
  ) => {
    return (
      <form action={action}>
        <input type="hidden" name="simulationId" value={resolvedParams.instanceId} />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          onClick={(e) => {
            if (!confirm(confirmationMessage)) {
              e.preventDefault();
            }
          }}
        >
          {action === pauseSimulation ? (
            <>
              <IconPlayerPause className="h-4 w-4 mr-1" />
              Pause
            </>
          ) : (
            <>
              <IconPlayerPlay className="h-4 w-4 mr-1" />
              Resume
            </>
          )}
        </Button>
      </form>
    );
  };

  // Get metrics data
  // In a real app, we would have a table for metrics
  // For now we'll generate some mock metrics based on the instance
  const generateMetrics = () => {
    if (resolvedParams.engineId === "chess-engine") {
      return {
        totalMoves: Math.floor(Math.random() * 50) + 10,
        averageMoveTime: `${Math.floor(Math.random() * 60) + 20} seconds`,
        material: { white: 39, black: 39 },
        positionEvaluation: `+${(Math.random() * 0.5).toFixed(1)}`,
        gamePhase: ["Opening", "Middlegame", "Endgame"][
          Math.floor(Math.random() * 3)
        ],
      };
    } else {
      return {
        totalTrades: Math.floor(Math.random() * 200) + 50,
        averageTradeSize: `$${Math.floor(Math.random() * 10000) + 1000}`,
        topPerformer: ["AAPL", "MSFT", "GOOGL", "AMZN"][
          Math.floor(Math.random() * 4)
        ],
        worstPerformer: ["META", "NFLX", "TSLA", "INTC"][
          Math.floor(Math.random() * 4)
        ],
        marketReturn: (Math.random() * 10).toFixed(1),
        benchmarkReturn: (Math.random() * 10).toFixed(1),
      };
    }
  };

  const metrics = generateMetrics();

  return (
    <div className="flex flex-col space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link href={`/simulations/${resolvedParams.engineId}`}>
            <Button variant="ghost" size="icon">
              <IconChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold">{instance.name}</h1>
          <StatusBadge status={instance.status} />
        </div>
        <div className="flex items-center space-x-2">
          {instance.status === "running" &&
            createActionForm(
              pauseSimulation,
              "Are you sure you want to pause this simulation?",
            )}

          {instance.status === "paused" &&
            createActionForm(
              resumeSimulation,
              "Are you sure you want to resume this simulation?",
            )}

          <Button variant="outline" size="sm">
            <IconEye className="h-4 w-4 mr-1" />
            Live View
          </Button>

          <Button variant="outline" size="sm">
            <IconDownload className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Progress bar for running simulations */}
      {instance.status === "running" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <IconClock className="h-4 w-4 mr-1.5 text-muted-foreground" />
              <span className="text-muted-foreground">
                Started{" "}
                {formatDateTime(instance.started_at || instance.created_at)}
              </span>
            </div>
            {instance.estimated_completion_time && (
              <span className="font-medium">
                {getRemainingTime(instance.estimated_completion_time)}
              </span>
            )}
          </div>
          <Progress value={instance.progress} className="h-2" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">
                <IconActivity className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="configuration">
                <IconSettings className="h-4 w-4 mr-2" />
                Configuration
              </TabsTrigger>
              <TabsTrigger value="participants">
                <IconUsers className="h-4 w-4 mr-2" />
                Participants
              </TabsTrigger>
              <TabsTrigger value="logs">
                <IconCode className="h-4 w-4 mr-2" />
                Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Simulation Details</CardTitle>
                  <CardDescription>{instance.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Engine Information
                      </h4>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="font-medium">Name:</span>{" "}
                          {instance.engine_name}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Version:</span>{" "}
                          {instance.engine_version}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Created:</span>{" "}
                          {formatDateTime(instance.created_at)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Simulation Metrics
                      </h4>
                      {resolvedParams.engineId === "chess-engine" ? (
                        <div className="space-y-1">
                          <p className="text-sm">
                            <span className="font-medium">Total Moves:</span>{" "}
                            {metrics.totalMoves}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Avg. Move Time:</span>{" "}
                            {metrics.averageMoveTime}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Position Eval:</span>{" "}
                            {metrics.positionEvaluation}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Game Phase:</span>{" "}
                            {metrics.gamePhase}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-sm">
                            <span className="font-medium">Total Trades:</span>{" "}
                            {metrics.totalTrades}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">
                              Avg. Trade Size:
                            </span>{" "}
                            {metrics.averageTradeSize}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Market Return:</span>{" "}
                            {metrics.marketReturn}%
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Benchmark:</span>{" "}
                            {metrics.benchmarkReturn}%
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border p-4 h-64 flex items-center justify-center">
                    <div className="text-center">
                      <IconChartLine className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-sm text-muted-foreground">
                        Visualization of performance metrics would appear here
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="configuration" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Engine Configuration</CardTitle>
                  <CardDescription>
                    Settings used for this simulation instance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {Object.entries(instance.configuration || {}).map(
                      ([key, value]) => (
                        <div key={key} className="space-y-1">
                          <p className="text-sm font-medium capitalize">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="text-sm">
                            {typeof value === "boolean"
                              ? value
                                ? "Enabled"
                                : "Disabled"
                              : (value as string)}
                          </p>
                          <Separator className="mt-2" />
                        </div>
                      ),
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="participants" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Participating Agents</CardTitle>
                  <CardDescription>
                    Agents involved in this simulation and their current
                    performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {participants.length > 0 ? (
                      participants.map((agent) => (
                        <div
                          key={agent.id}
                          className="flex flex-col rounded-lg border p-4"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-sm font-medium">
                                {agent.agent_name}
                                {agent.agent_type === "premium" && (
                                  <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                                    Premium
                                  </span>
                                )}
                              </h4>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {agent.agent_description}
                              </p>
                            </div>
                            <div className="text-right">
                              {resolvedParams.engineId === "chess-engine" ? (
                                <div>
                                  <p className="text-sm font-medium">
                                    Score: {agent.current_score || 0}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Rating: {agent.rating || "N/A"}
                                  </p>
                                </div>
                              ) : (
                                <div>
                                  <p className="text-sm font-medium">
                                    Returns: {agent.current_returns || 0}%
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Strategy: {agent.strategy || "N/A"}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          {resolvedParams.engineId === "trading-sim" && (
                            <div className="mt-4">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Performance</span>
                                <span>{agent.current_returns || 0}%</span>
                              </div>
                              <Progress
                                value={Math.min(
                                  100,
                                  (agent.current_returns || 0) * 5,
                                )}
                                className="h-1.5"
                              />
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center border rounded-lg">
                        <p className="text-muted-foreground">
                          No agents have been added to this simulation yet
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs" className="mt-6">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle>Simulation Logs</CardTitle>
                    <Button variant="outline" size="sm">
                      <IconRefresh className="h-4 w-4 mr-2" />
                      Refresh
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border bg-muted/40 p-4 font-mono text-sm">
                    {logs.length > 0 ? (
                      <div className="space-y-3">
                        {logs.map((log: SimulationLog, index: number) => (
                          <div
                            key={index}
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
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center">
                        <p className="text-muted-foreground">
                          No logs available for this simulation
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="pt-2">
                  <Button variant="outline" className="w-full">
                    Load More Logs
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Prediction Market</CardTitle>
              <CardDescription>
                Current market probabilities for this simulation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {instance.has_market && instance.market_id ? (
                <div className="space-y-4">
                  <p className="text-sm font-medium">
                    Which agent will win this simulation?
                  </p>

                  <div className="space-y-3">
                    {participants
                      .slice(0, 3)
                      .map((participant: SimulationParticipant) => {
                        const probability = Math.random() * 0.8; // Mock probability
                        return (
                          <div key={participant.id} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{participant.agent_name} wins</span>
                              <span className="font-medium">
                                {(probability * 100).toFixed(1)}%
                              </span>
                            </div>
                            <Progress
                              value={probability * 100}
                              className="h-2"
                            />
                          </div>
                        );
                      })}

                    {/* Add draw option for chess */}
                    {resolvedParams.engineId === "chess-engine" && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Draw</span>
                          <span className="font-medium">10.0%</span>
                        </div>
                        <Progress value={10} className="h-2" />
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <div className="rounded-lg border p-3 grid grid-cols-2 gap-2 text-center text-sm">
                      <div>
                        <p className="text-muted-foreground">Volume</p>
                        <p className="font-medium">
                          {Math.floor(Math.random() * 5000)} $BET
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Participants</p>
                        <p className="font-medium">
                          {Math.floor(Math.random() * 100)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button className="w-full" asChild>
                    <Link href={`/markets/${instance.market_id}`}>
                      Trade on Outcome
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No prediction market available for this simulation
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <IconReport className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <IconDownload className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <IconMessages className="h-4 w-4 mr-2" />
                Add Comment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

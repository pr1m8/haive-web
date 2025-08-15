import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import { ScrollArea } from "@haive/ui"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import Link from "next/link";
import {
  IconChevronLeft,
  IconPlus,
  IconClockPlay,
  IconUsers,
  IconSettings,
  IconPlayerPlay,
  IconDeviceDesktop,
  IconBook,
  IconTrophy,
  IconCode,
  IconCoin,
  IconChartBar,
  IconTable,
} from "@tabler/icons-react";
import { getUser } from "@/lib/auth";
import { Tag, Clock, Gauge, DollarSign } from "lucide-react";
import { Chip } from "@haive/ui"
import { Separator } from "@haive/ui"

// Add TypeEngine interface for engine type
interface TypeEngine {
  id: string;
  name: string;
  description: string;
  version: string;
  creator: string;
  createdAt: string;
  updatedAt: string;
  totalInstances: number;
  activeInstances: number;
  rating: number;
  tags: string[];
  stats: {
    totalGames?: number;
    totalAgents: number;
    averageGameDuration?: string;
    topElo?: number;
    totalTrades?: number;
    averageSimDuration?: string;
    highestReturn?: string;
  };
  documentation: string;
  configOptions: Array<{
    id: string;
    name: string;
    type: string;
    options: string[];
  }>;
  category: string;
  status: string;
  capabilities: string[];
  pricing: {
    basePrice: number;
    currency: string;
    unit: string;
    volume: Array<{
      threshold: number;
      price: number;
    }>;
  };
  requirements: {
    minAgents: number;
    maxAgents: number;
    supportedAgentTypes: string[];
  };
  usageStats: {
    totalRuns: number;
    activeInstances: number;
    averageRuntime: string;
  };
  shortDescription: string;
}

// Add TypeEngineInstance interface for instance type
interface TypeEngineInstance {
  id: string;
  name: string;
  description: string;
  status: string;
  participants: Array<{
    id: string;
    name: string;
    rating?: number;
    strategy?: string;
  }>;
  startTime: string;
  currentState?: string;
  endTime?: string;
  result?: string;
  visibility: string;
  createdBy: string;
  viewCount: number;
}

// Sample engine data - would come from database in real app
const getEngineData = (engineId: string): TypeEngine | null => {
  const engines: Record<string, TypeEngine> = {
    "chess-engine": {
      id: "chess-engine",
      name: "Chess Engine",
      description:
        "A chess simulation environment for testing AI agents in chess gameplay",
      version: "2.1.0",
      creator: "ai_research_team",
      createdAt: "2023-09-15T14:30:00Z",
      updatedAt: "2024-06-02T10:45:00Z",
      totalInstances: 1254,
      activeInstances: 32,
      rating: 4.8,
      tags: ["Game", "Strategy", "Turn-based"],
      stats: {
        totalGames: 15843,
        totalAgents: 124,
        averageGameDuration: "12 minutes",
        topElo: 3105,
      },
      documentation: "https://docs.example.com/chess-engine",
      configOptions: [
        {
          id: "time_control",
          name: "Time Control",
          type: "select",
          options: ["Blitz (5 min)", "Rapid (15 min)", "Classical (30 min)"],
        },
        {
          id: "opening_book",
          name: "Opening Book",
          type: "select",
          options: ["Standard", "Champions", "Random"],
        },
        // Other config options omitted for brevity
      ],
      category: "Game",
      status: "active",
      capabilities: [
        "Standard chess rules and variations",
        "ELO rating system",
        "Performance analytics",
        "Multi-agent tournaments",
        "Historical game replay",
      ],
      pricing: {
        basePrice: 0.05,
        currency: "USD",
        unit: "per game",
        volume: [
          { threshold: 100, price: 0.045 },
          { threshold: 1000, price: 0.04 },
          { threshold: 10000, price: 0.035 },
        ],
      },
      requirements: {
        minAgents: 1,
        maxAgents: 2,
        supportedAgentTypes: ["standard", "custom"],
      },
      usageStats: {
        totalRuns: 25430,
        activeInstances: 128,
        averageRuntime: "4.2 min",
      },
      shortDescription:
        "Train and test AI chess agents in a professional-grade simulation environment.",
    },
    "trading-sim": {
      id: "trading-sim",
      name: "Trading Simulator",
      description:
        "Financial market simulation for testing trading algorithms and strategies",
      version: "1.3.5",
      creator: "quant_research",
      createdAt: "2023-11-08T09:20:00Z",
      updatedAt: "2024-05-28T16:35:00Z",
      totalInstances: 783,
      activeInstances: 48,
      rating: 4.6,
      tags: ["Finance", "Trading", "Markets"],
      stats: {
        totalTrades: 253412,
        totalAgents: 89,
        averageSimDuration: "3.2 days",
        highestReturn: "42.8%",
      },
      documentation: "https://docs.example.com/trading-sim",
      configOptions: [
        {
          id: "market_scenario",
          name: "Market Scenario",
          type: "select",
          options: [
            "Bull Market",
            "Bear Market",
            "Volatile",
            "Sideways",
            "Black Swan",
          ],
        },
        {
          id: "trading_period",
          name: "Trading Period",
          type: "select",
          options: ["1 Day", "1 Week", "1 Month", "3 Months"],
        },
        // Other config options omitted for brevity
      ],
      category: "Finance",
      status: "active",
      capabilities: [
        "Historical market data",
        "Real-time simulation",
        "Multiple asset classes",
        "Configurable market conditions",
        "Transaction cost modeling",
      ],
      pricing: {
        basePrice: 0.1,
        currency: "USD",
        unit: "per trading hour",
        volume: [
          { threshold: 50, price: 0.09 },
          { threshold: 500, price: 0.08 },
          { threshold: 5000, price: 0.07 },
        ],
      },
      requirements: {
        minAgents: 1,
        maxAgents: 25,
        supportedAgentTypes: ["standard", "custom", "premium"],
      },
      usageStats: {
        totalRuns: 18750,
        activeInstances: 89,
        averageRuntime: "12.8 hours",
      },
      shortDescription:
        "Develop and backtest trading algorithms in a simulated market environment.",
    },
  };

  return engines[engineId] || null;
};

// Sample instance data
const getEngineInstances = (engineId: string): TypeEngineInstance[] => {
  const instancesData: Record<string, TypeEngineInstance[]> = {
    "chess-engine": [
      {
        id: "chess-instance-1",
        name: "Championship Match #42",
        description: "Tournament-style match with 2 top-rated agents",
        status: "running",
        participants: [
          { id: "agent-1", name: "ChessMaster Pro", rating: 2850 },
          { id: "agent-2", name: "DeepChess RL", rating: 2780 },
        ],
        startTime: "2024-06-10T14:30:00Z",
        currentState: "Turn 24 - Black to move",
        visibility: "public",
        createdBy: "tournament_admin",
        viewCount: 142,
      },
      {
        id: "chess-instance-2",
        name: "Training Game #156",
        description: "Training match for new neural network architecture",
        status: "completed",
        participants: [
          { id: "agent-3", name: "GrandMaster GPT", rating: 2920 },
          { id: "agent-4", name: "Chess Transformer", rating: 2690 },
        ],
        startTime: "2024-06-08T09:15:00Z",
        endTime: "2024-06-08T10:02:00Z",
        result: "White wins by checkmate",
        visibility: "private",
        createdBy: "research_team",
        viewCount: 15,
      },
      {
        id: "chess-instance-3",
        name: "Beginner vs Pro Benchmark",
        description:
          "Testing performance gap between entry-level and pro agents",
        status: "scheduled",
        participants: [
          { id: "agent-5", name: "Novice Engine", rating: 1580 },
          { id: "agent-3", name: "GrandMaster GPT", rating: 2920 },
        ],
        startTime: "2024-06-15T18:00:00Z",
        visibility: "public",
        createdBy: "benchmark_team",
        viewCount: 78,
      },
      {
        id: "chess-instance-4",
        name: "Long-form Classical Match",
        description: "Full tournament rules classical chess match",
        status: "paused",
        participants: [
          { id: "agent-1", name: "ChessMaster Pro", rating: 2850 },
          { id: "agent-3", name: "GrandMaster GPT", rating: 2920 },
        ],
        startTime: "2024-06-05T10:00:00Z",
        currentState: "Turn 36 - White to move",
        visibility: "public",
        createdBy: "tournament_admin",
        viewCount: 256,
      },
    ],
    "trading-sim": [
      {
        id: "trading-instance-1",
        name: "Bull Market Challenge",
        description: "Testing performance during strong upward trends",
        status: "running",
        participants: [
          { id: "agent-6", name: "TradingMaster AI", strategy: "Momentum" },
          { id: "agent-7", name: "ValueInvestor Bot", strategy: "Value" },
          {
            id: "agent-8",
            name: "QuantStrategy",
            strategy: "Statistical Arbitrage",
          },
        ],
        startTime: "2024-06-01T09:30:00Z",
        currentState: "Day 10 - Market up 3.2%",
        visibility: "public",
        createdBy: "market_analyst",
        viewCount: 89,
      },
      {
        id: "trading-instance-2",
        name: "Black Swan Event Simulation",
        description: "Testing resilience during market crash scenarios",
        status: "completed",
        participants: [
          { id: "agent-6", name: "TradingMaster AI", strategy: "Momentum" },
          { id: "agent-7", name: "ValueInvestor Bot", strategy: "Value" },
          {
            id: "agent-8",
            name: "QuantStrategy",
            strategy: "Statistical Arbitrage",
          },
          {
            id: "agent-9",
            name: "AlphaTrader",
            strategy: "Reinforcement Learning",
          },
        ],
        startTime: "2024-05-20T09:30:00Z",
        endTime: "2024-05-25T16:00:00Z",
        result: "AlphaTrader +5.2%, all others negative returns",
        visibility: "public",
        createdBy: "risk_management",
        viewCount: 324,
      },
      {
        id: "trading-instance-3",
        name: "Quarterly Benchmark Test",
        description: "Standard benchmark test run every quarter",
        status: "scheduled",
        participants: [
          { id: "agent-6", name: "TradingMaster AI", strategy: "Momentum" },
          { id: "agent-7", name: "ValueInvestor Bot", strategy: "Value" },
          {
            id: "agent-8",
            name: "QuantStrategy",
            strategy: "Statistical Arbitrage",
          },
          {
            id: "agent-9",
            name: "AlphaTrader",
            strategy: "Reinforcement Learning",
          },
        ],
        startTime: "2024-06-30T00:00:00Z",
        visibility: "public",
        createdBy: "benchmark_team",
        viewCount: 56,
      },
    ],
  };

  return instancesData[engineId] || [];
};

// Format date for display
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Get status badge color
const getStatusColor = (status: string) => {
  switch (status) {
    case "running":
      return "success";
    case "completed":
      return "secondary";
    case "scheduled":
      return "warning";
    case "paused":
      return "orange";
    default:
      return "secondary";
  }
};

export default async function EnginePage({
  params,
}: {
  params: Promise<{ engineId: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getUser();

  if (!session) {
    redirect("/login");
  }

  const resolvedParams = await params;
  const engine = getEngineData(resolvedParams.engineId);

  if (!engine) {
    notFound();
  }

  const instances = getEngineInstances(resolvedParams.engineId);

  // Filter instances by status
  const runningInstances = instances.filter(
    (i: TypeEngineInstance) => i.status === "running",
  );
  const scheduledInstances = instances.filter(
    (i: TypeEngineInstance) => i.status === "scheduled",
  );
  const completedInstances = instances.filter(
    (i: TypeEngineInstance) => i.status === "completed",
  );
  const pausedInstances = instances.filter(
    (i: TypeEngineInstance) => i.status === "paused",
  );

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto p-6 space-y-6">
        {/* Back Link */}
        <div>
          <Button variant="ghost" className="gap-1 p-0" asChild>
            <Link href="/simulations">
              <IconChevronLeft className="h-4 w-4" />
              <span>Back to Simulation Engines</span>
            </Link>
          </Button>
        </div>

        {/* Page Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {engine.name}
              </h1>
              <Badge variant="outline">v{engine.version}</Badge>
            </div>
            <p className="text-muted-foreground mt-1 max-w-2xl">
              {engine.shortDescription}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {engine.tags.map((tag: string, index: number) => (
                <Badge key={index} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href={`/simulations/${resolvedParams.engineId}/create`}>
                <IconPlus className="h-4 w-4 mr-1" />
                Create Instance
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={engine.documentation} target="_blank">
                <IconBook className="h-4 w-4 mr-1" />
                Documentation
              </Link>
            </Button>
          </div>
        </div>

        {/* Engine Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Total Instances
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {engine.totalInstances.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {engine.activeInstances} currently active
              </p>
            </CardContent>
          </Card>

          {resolvedParams.engineId === "chess-engine" ? (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Games
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {engine.stats.totalGames?.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Avg. duration: {engine.stats.averageGameDuration}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Agents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {engine.stats.totalAgents}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Top ELO: {engine.stats.topElo}
                  </p>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Trades
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {engine.stats.totalTrades?.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Across all instances
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Trading Agents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {engine.stats.totalAgents}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Best Return: {engine.stats.highestReturn}
                  </p>
                </CardContent>
              </Card>
            </>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Engine Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{engine.rating}/5.0</div>
              <p className="text-xs text-muted-foreground">
                Last updated: {new Date(engine.updatedAt).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Instances Tab Content */}
        <div className="mt-6">
          <Tabs defaultValue="running" className="space-y-4">
            <TabsList>
              <TabsTrigger value="running" className="gap-1">
                <IconClockPlay className="h-4 w-4" />
                <span>Running ({runningInstances.length})</span>
              </TabsTrigger>
              <TabsTrigger value="scheduled" className="gap-1">
                <IconSettings className="h-4 w-4" />
                <span>Scheduled ({scheduledInstances.length})</span>
              </TabsTrigger>
              <TabsTrigger value="completed" className="gap-1">
                <IconDeviceDesktop className="h-4 w-4" />
                <span>Completed ({completedInstances.length})</span>
              </TabsTrigger>
              <TabsTrigger value="paused" className="gap-1">
                <IconPlayerPlay className="h-4 w-4" />
                <span>Paused ({pausedInstances.length})</span>
              </TabsTrigger>
            </TabsList>

            {/* Running Instances Tab */}
            <TabsContent value="running" className="space-y-4">
              {runningInstances.length === 0 ? (
                <div className="p-8 text-center border rounded-lg">
                  <p className="text-muted-foreground">No running instances</p>
                  <Button className="mt-2" asChild>
                    <Link href={`/simulations/${resolvedParams.engineId}/create`}>
                      <IconPlus className="h-4 w-4 mr-1" />
                      Create Instance
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {runningInstances.map((instance: TypeEngineInstance) => (
                    <InstanceCard
                      key={instance.id}
                      instance={instance}
                      engineId={resolvedParams.engineId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Scheduled Instances Tab */}
            <TabsContent value="scheduled" className="space-y-4">
              {scheduledInstances.length === 0 ? (
                <div className="p-8 text-center border rounded-lg">
                  <p className="text-muted-foreground">
                    No scheduled instances
                  </p>
                  <Button className="mt-2" asChild>
                    <Link href={`/simulations/${resolvedParams.engineId}/create`}>
                      <IconPlus className="h-4 w-4 mr-1" />
                      Create Instance
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scheduledInstances.map((instance: TypeEngineInstance) => (
                    <InstanceCard
                      key={instance.id}
                      instance={instance}
                      engineId={resolvedParams.engineId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Completed Instances Tab */}
            <TabsContent value="completed" className="space-y-4">
              {completedInstances.length === 0 ? (
                <div className="p-8 text-center border rounded-lg">
                  <p className="text-muted-foreground">
                    No completed instances
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completedInstances.map((instance: TypeEngineInstance) => (
                    <InstanceCard
                      key={instance.id}
                      instance={instance}
                      engineId={resolvedParams.engineId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Paused Instances Tab */}
            <TabsContent value="paused" className="space-y-4">
              {pausedInstances.length === 0 ? (
                <div className="p-8 text-center border rounded-lg">
                  <p className="text-muted-foreground">No paused instances</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pausedInstances.map((instance: TypeEngineInstance) => (
                    <InstanceCard
                      key={instance.id}
                      instance={instance}
                      engineId={resolvedParams.engineId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Integration Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <div className="flex-1">
                <CardTitle className="text-base">Benchmarks</CardTitle>
                <CardDescription>
                  Standardized performance tests
                </CardDescription>
              </div>
              <IconTrophy className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-sm">
              <p>Compare agent performance across standardized tasks</p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/benchmarks?engine=${resolvedParams.engineId}`}>
                  <IconChartBar className="h-4 w-4 mr-1" />
                  View Benchmarks
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <div className="flex-1">
                <CardTitle className="text-base">Prediction Markets</CardTitle>
                <CardDescription>Forecast simulation outcomes</CardDescription>
              </div>
              <IconCoin className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-sm">
              <p>Participate in markets predicting simulation results</p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/markets?category=${resolvedParams.engineId}`}>
                  <IconChartBar className="h-4 w-4 mr-1" />
                  Explore Markets
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <div className="flex-1">
                <CardTitle className="text-base">Agent Development</CardTitle>
                <CardDescription>Create compatible agents</CardDescription>
              </div>
              <IconCode className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-sm">
              <p>Build and test agents for this simulation engine</p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/agents/create?engine=${resolvedParams.engineId}`}>
                  <IconCode className="h-4 w-4 mr-1" />
                  Develop Agent
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
}

// Instance Card Component
function InstanceCard({
  instance,
  engineId,
}: {
  instance: TypeEngineInstance;
  engineId: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{instance.name}</CardTitle>
            <CardDescription>{instance.description}</CardDescription>
          </div>
          <Badge className={`${getStatusColor(instance.status)}`}>
            {instance.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2 space-y-4">
        <div>
          <h4 className="text-sm font-medium mb-1">Participants</h4>
          <div className="flex flex-wrap gap-1">
            {instance.participants.map((participant: any) => (
              <Badge
                key={participant.id}
                variant="outline"
                className="font-normal"
              >
                {participant.name}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex gap-4 text-sm">
          <div>
            <h4 className="text-xs font-medium text-muted-foreground">
              Started
            </h4>
            <p>{formatDate(instance.startTime)}</p>
          </div>
          {instance.endTime && (
            <div>
              <h4 className="text-xs font-medium text-muted-foreground">
                Completed
              </h4>
              <p>{formatDate(instance.endTime)}</p>
            </div>
          )}
        </div>

        {instance.currentState && (
          <div className="text-sm">
            <h4 className="text-xs font-medium text-muted-foreground">
              Current State
            </h4>
            <p>{instance.currentState}</p>
          </div>
        )}

        {instance.result && (
          <div className="text-sm">
            <h4 className="text-xs font-medium text-muted-foreground">
              Result
            </h4>
            <p>{instance.result}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between">
        <div className="flex items-center text-sm text-muted-foreground">
          <IconUsers className="h-4 w-4 mr-1" />
          <span>{instance.viewCount} viewers</span>
        </div>
        <Button size="sm" asChild>
          <Link href={`/simulations/${engineId}/instances/${instance.id}`}>
            {instance.status === "running" ? (
              <>
                <IconPlayerPlay className="h-4 w-4 mr-1" />
                View Live
              </>
            ) : (
              <>
                <IconTable className="h-4 w-4 mr-1" />
                View Details
              </>
            )}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

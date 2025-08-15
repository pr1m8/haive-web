import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import { ScrollArea } from "@haive/ui"
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { Textarea } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Separator } from "@haive/ui"
import { Label } from "@haive/ui"
import { Checkbox } from "@haive/ui"
import { Switch } from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import Link from "next/link";
import {
  IconChevronLeft,
  IconPlus,
  IconSettings,
  IconUsers,
  IconRocket,
  IconEye,
  IconLock,
  IconCoin,
  IconCheck,
} from "@tabler/icons-react";
import { getUser } from "@/lib/auth";

// Type for engine configuration options
interface EngineOption {
  id: string;
  name: string;
  type: string;
  default?: any;
  required?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }> | string[];
}

// Type for engine data
interface Engine {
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
  configOptions: EngineOption[];
  category: string;
  status: string;
  capabilities: string[];
  pricing: {
    basePrice: number;
    currency: string;
    unit: string;
    volume: Array<{ threshold: number; price: number }>;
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
}

// Type for agent data
interface Agent {
  id: string;
  name: string;
  type: string;
  description: string;
  rating?: number;
  strategy?: string;
}

// Define engines with type
const getEngineData = (engineId: string): Engine | null => {
  const engines: Record<string, Engine> = {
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
        {
          id: "board_size",
          name: "Board Size",
          type: "select",
          options: ["Standard (8x8)", "Extended (10x10)"],
        },
        {
          id: "variant",
          name: "Game Variant",
          type: "select",
          options: ["Standard", "Chess960", "Crazyhouse", "King of the Hill"],
        },
        {
          id: "analysis",
          name: "Post-game Analysis",
          type: "checkbox",
          default: true,
        },
        {
          id: "elo_tracking",
          name: "ELO Tracking",
          type: "checkbox",
          default: true,
        },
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
        {
          id: "starting_capital",
          name: "Starting Capital",
          type: "select",
          options: ["$10,000", "$50,000", "$100,000", "$500,000"],
        },
        {
          id: "asset_classes",
          name: "Asset Classes",
          type: "select",
          options: ["Stocks Only", "Stocks & Bonds", "Multi-Asset", "Crypto"],
        },
        {
          id: "transaction_costs",
          name: "Transaction Costs",
          type: "checkbox",
          default: true,
        },
        {
          id: "real_time_data",
          name: "Real-time Data",
          type: "checkbox",
          default: false,
        },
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
    },
  };

  return engines[engineId] || null;
};

// Simple agent selection for the form
const availableAgents = [
  {
    id: "agent-1",
    name: "ChessMaster Pro",
    type: "standard",
    description: "Expert-level chess agent with advanced opening strategies",
    rating: 2850,
  },
  {
    id: "agent-2",
    name: "DeepChess RL",
    type: "standard",
    description: "Reinforcement learning based chess agent",
    rating: 2780,
  },
  {
    id: "agent-3",
    name: "GrandMaster GPT",
    type: "premium",
    description: "GPT-based chess agent with grandmaster level strategies",
    rating: 2920,
  },
  {
    id: "agent-4",
    name: "Chess Transformer",
    type: "standard",
    description: "Transformer architecture chess agent",
    rating: 2690,
  },
  {
    id: "agent-5",
    name: "Novice Engine",
    type: "standard",
    description: "Entry-level chess agent for beginners",
    rating: 1580,
  },
  {
    id: "agent-6",
    name: "TradingMaster AI",
    type: "premium",
    description: "Advanced trading agent focusing on momentum strategies",
    strategy: "Momentum",
  },
  {
    id: "agent-7",
    name: "ValueInvestor Bot",
    type: "standard",
    description: "Trading agent implementing value investing principles",
    strategy: "Value",
  },
  {
    id: "agent-8",
    name: "QuantStrategy",
    type: "premium",
    description: "Quantitative analysis based trading agent",
    strategy: "Statistical Arbitrage",
  },
  {
    id: "agent-9",
    name: "AlphaTrader",
    type: "premium",
    description: "Reinforcement learning based trading agent",
    strategy: "Reinforcement Learning",
  },
];

export default async function NewSimulationPage({
  params,
}: {
  params: Promise<{ engineId: string }>;
}) {
  const user = await getUser();
  if (!user) {
    redirect("/login?next=/simulations");
  }

  const resolvedParams = await params;
  const engine = getEngineData(resolvedParams.engineId);

  if (!engine) {
    notFound();
  }

  // Filter agents relevant to this engine type
  const relevantAgents = availableAgents.filter((agent) => {
    if (engine.id === "chess-engine") {
      return "rating" in agent;
    } else if (engine.id === "trading-sim") {
      return "strategy" in agent;
    }
    return true;
  });

  return (
    <div className="flex flex-col space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Link href={`/simulations/${resolvedParams.engineId}`}>
            <Button variant="ghost" size="icon">
              <IconChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold">Create New Simulation</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <IconRocket className="h-5 w-5" />
            <span>New {engine.name} Simulation</span>
          </CardTitle>
          <CardDescription>
            Configure your simulation settings and select participating agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="simulation-name">Simulation Name</Label>
                  <Input
                    id="simulation-name"
                    placeholder="Enter a descriptive name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="simulation-visibility">Visibility</Label>
                  <Select defaultValue="public">
                    <SelectTrigger>
                      <SelectValue placeholder="Select visibility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">
                        <div className="flex items-center">
                          <IconEye className="mr-2 h-4 w-4" />
                          <span>Public (Anyone can view)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="private">
                        <div className="flex items-center">
                          <IconLock className="mr-2 h-4 w-4" />
                          <span>Private (Only you can view)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="simulation-description">Description</Label>
                <Textarea
                  id="simulation-description"
                  placeholder="Describe the purpose of this simulation"
                  rows={3}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Engine Configuration</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {engine.configOptions.map((option: EngineOption) => (
                  <div key={option.id} className="space-y-2">
                    <Label htmlFor={option.id}>{option.name}</Label>
                    {option.type === "select" && option.options && (
                      <Select
                        defaultValue={
                          Array.isArray(option.options)
                            ? typeof option.options[0] === "string"
                              ? option.options[0]
                              : option.options[0].value
                            : ""
                        }
                      >
                        <SelectTrigger id={option.id}>
                          <SelectValue placeholder={`Select ${option.name}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.isArray(option.options) &&
                            option.options.map((opt) => {
                              // Handle both string options and {value, label} objects
                              const value =
                                typeof opt === "string" ? opt : opt.value;
                              const label =
                                typeof opt === "string" ? opt : opt.label;
                              return (
                                <SelectItem key={value} value={value}>
                                  {label}
                                </SelectItem>
                              );
                            })}
                        </SelectContent>
                      </Select>
                    )}
                    {option.type === "checkbox" && (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={option.id}
                          defaultChecked={option.default}
                        />
                        <label
                          htmlFor={option.id}
                          className="text-sm text-muted-foreground"
                        >
                          Enable {option.name}
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Select Agents</h3>
                <p className="text-sm text-muted-foreground">
                  {engine.requirements.minAgents ===
                  engine.requirements.maxAgents
                    ? `Exactly ${engine.requirements.minAgents} required`
                    : `${engine.requirements.minAgents}-${engine.requirements.maxAgents} agents required`}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {relevantAgents.slice(0, 6).map((agent) => (
                  <div
                    key={agent.id}
                    className="flex items-start space-x-3 rounded-lg border p-3"
                  >
                    <Checkbox id={`agent-${agent.id}`} />
                    <div>
                      <label
                        htmlFor={`agent-${agent.id}`}
                        className="block text-sm font-medium cursor-pointer"
                      >
                        {agent.name}
                        {agent.type === "premium" && (
                          <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                            Premium
                          </span>
                        )}
                      </label>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {agent.description}
                      </p>
                      <div className="mt-1 text-xs">
                        {"rating" in agent && (
                          <span className="text-blue-600">
                            Rating: {agent.rating}
                          </span>
                        )}
                        {"strategy" in agent && (
                          <span className="text-green-600">
                            Strategy: {agent.strategy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full">
                <IconPlus className="mr-2 h-4 w-4" />
                Browse More Agents
              </Button>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Create Market (Optional)</h3>
              <div className="rounded-lg border p-4">
                <div className="flex items-start space-x-3">
                  <Switch id="create-market" />
                  <div>
                    <Label htmlFor="create-market" className="cursor-pointer">
                      Create prediction market for this simulation
                    </Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Allow users to bet on the outcome of this simulation using
                      $BET tokens
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-4 pl-8">
                  <div className="space-y-2">
                    <Label htmlFor="market-question">Market Question</Label>
                    <Input
                      id="market-question"
                      placeholder="E.g., Which agent will win this chess match?"
                      disabled
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="market-resolution">
                        Resolution Method
                      </Label>
                      <Select disabled defaultValue="automatic">
                        <SelectTrigger id="market-resolution">
                          <SelectValue placeholder="Select resolution method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="automatic">
                            Automatic (Based on simulation result)
                          </SelectItem>
                          <SelectItem value="manual">
                            Manual Resolution
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="liquidity-pool">
                        Initial Liquidity Pool
                      </Label>
                      <div className="flex items-center">
                        <Input
                          id="liquidity-pool"
                          placeholder="Amount"
                          disabled
                          className="rounded-r-none"
                        />
                        <Button
                          variant="secondary"
                          disabled
                          className="rounded-l-none border border-l-0"
                        >
                          <IconCoin className="mr-2 h-4 w-4" />
                          $BET
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <Button variant="outline">Save as Draft</Button>
          <Button>
            <IconCheck className="mr-2 h-4 w-4" />
            Launch Simulation
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

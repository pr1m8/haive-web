import { ScrollArea } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

// Import our new components
import { InstanceHeader } from "@/components/simulations/instance-header";
import { SimulationView } from "@/components/simulations/simulation-view";
import { HistoryTab } from "@/components/simulations/history-tab";
import { LogsTab } from "@/components/simulations/logs-tab";
import { ParticipantsTab } from "@/components/simulations/participants-tab";
import { CommentsTab } from "@/components/simulations/comments-tab";
import { MarketPanel } from "@/components/simulations/market-panel";
import { PerformancePanel } from "@/components/simulations/performance-panel";
import { ParticipantsPanel } from "@/components/simulations/participants-panel";

// Define TypeScript interfaces for our data
interface ChessMove {
  turn: number;
  white: string;
  black: string;
}

interface SimulationStep {
  step: number;
  action: string;
  agent: string;
  result: string;
}

interface MarketPrediction {
  option: string;
  probability: number;
}

interface Log {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  details?: Record<string, any>;
}

interface Comment {
  id: string;
  user: {
    name: string;
    avatar?: string;
  };
  content: string;
  timestamp: string;
}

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

interface SimulationInstance {
  id: string;
  name: string;
  description: string;
  engineId: string;
  engineName: string;
  status: string;
  startedAt: string;
  currentTurn?: number;
  currentStep?: number;
  participants: Participant[];
  moveHistory?: ChessMove[];
  stepHistory?: SimulationStep[];
  logs: Log[];
  comments: Comment[];
  boardState?: {
    fen: string;
  };
  hasMarket: boolean;
  marketId?: string;
  predictions: MarketPrediction[];
}

interface InstanceData {
  [engineId: string]: {
    [instanceId: string]: SimulationInstance;
  };
}

// Mock function to get instance data - would be replaced with actual data fetching
const getInstanceData = (
  engineId: string,
  instanceId: string,
): SimulationInstance | null => {
  const instances: InstanceData = {
    "chess-engine": {
      "chess-match-123": {
        id: "chess-match-123",
        name: "Championship Match #42",
        description: "Tournament-style match with 2 top-rated agents",
        engineId: "chess-engine",
        engineName: "Chess Engine",
        status: "running",
        startedAt: "2024-06-10T14:30:00Z",
        currentTurn: 24,
        participants: [
          {
            id: "p1",
            agent_id: "agent-1",
            agent_name: "ChessMaster Pro",
            agent_type: "neural-network",
            status: "active",
            current_score: 3,
            timeRemaining: "12:45",
          },
          {
            id: "p2",
            agent_id: "agent-2",
            agent_name: "DeepChess RL",
            agent_type: "reinforcement-learning",
            status: "active",
            current_score: 2,
            timeRemaining: "15:30",
          },
        ],
        moveHistory: [
          { turn: 1, white: "e4", black: "c5" },
          { turn: 2, white: "Nf3", black: "d6" },
          { turn: 3, white: "d4", black: "cxd4" },
          { turn: 4, white: "Nxd4", black: "Nf6" },
          { turn: 5, white: "Nc3", black: "a6" },
        ],
        boardState: {
          fen: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
        },
        logs: [
          {
            id: "log1",
            timestamp: "2024-06-10T14:35:12Z",
            level: "INFO",
            message: "Game started",
          },
          {
            id: "log2",
            timestamp: "2024-06-10T14:36:05Z",
            level: "INFO",
            message: "Move: e4",
          },
          {
            id: "log3",
            timestamp: "2024-06-10T14:36:45Z",
            level: "INFO",
            message: "Move: c5",
          },
          {
            id: "log4",
            timestamp: "2024-06-10T14:37:20Z",
            level: "WARNING",
            message: "Agent is using >50% of allocated time",
          },
        ],
        comments: [
          {
            id: "comment1",
            user: { name: "ChessExpert", avatar: "/avatars/01.png" },
            content: "Interesting opening choice by both players!",
            timestamp: "2024-06-10T14:40:00Z",
          },
          {
            id: "comment2",
            user: { name: "AIResearcher" },
            content:
              "DeepChess is employing a new variation of the Sicilian defense it learned during training.",
            timestamp: "2024-06-10T14:42:30Z",
          },
        ],
        hasMarket: true,
        marketId: "market-456",
        predictions: [
          { option: "White Wins", probability: 0.45 },
          { option: "Black Wins", probability: 0.4 },
          { option: "Draw", probability: 0.15 },
        ],
      },
    },
    "trading-sim": {
      "trading-sim-456": {
        id: "trading-sim-456",
        name: "Bull Market Simulation",
        description: "Evaluating agent performance in a bull market scenario",
        engineId: "trading-sim",
        engineName: "Trading Simulator",
        status: "running",
        startedAt: "2024-06-09T10:00:00Z",
        currentStep: 42,
        participants: [
          {
            id: "p3",
            agent_id: "agent-3",
            agent_name: "MarketMaster AI",
            agent_type: "reinforcement-learning",
            status: "active",
            current_returns: 12.4,
          },
          {
            id: "p4",
            agent_id: "agent-4",
            agent_name: "TradingBot Pro",
            agent_type: "rules-based",
            status: "active",
            current_returns: 8.7,
          },
          {
            id: "p5",
            agent_id: "agent-5",
            agent_name: "AlphaTrader",
            agent_type: "neural-network",
            status: "active",
            current_returns: 15.2,
          },
        ],
        stepHistory: [
          {
            step: 40,
            action: "BUY",
            agent: "MarketMaster AI",
            result: "Executed @ $134.56",
          },
          {
            step: 41,
            action: "SELL",
            agent: "TradingBot Pro",
            result: "Executed @ $98.32",
          },
          {
            step: 42,
            action: "HOLD",
            agent: "AlphaTrader",
            result: "No Action",
          },
        ],
        logs: [
          {
            id: "log1",
            timestamp: "2024-06-09T10:15:00Z",
            level: "INFO",
            message: "Simulation started with 3 agents",
          },
          {
            id: "log2",
            timestamp: "2024-06-09T10:30:12Z",
            level: "INFO",
            message: "Market conditions: Bullish",
          },
          {
            id: "log3",
            timestamp: "2024-06-09T11:05:45Z",
            level: "INFO",
            message: "Agent 'MarketMaster AI' performed BUY action",
          },
          {
            id: "log4",
            timestamp: "2024-06-09T11:15:32Z",
            level: "ERROR",
            message: "Network latency affecting price feed",
          },
        ],
        comments: [
          {
            id: "comment1",
            user: { name: "TradingExpert", avatar: "/avatars/03.png" },
            content:
              "Interesting to see how the neural network model is outperforming rule-based systems",
            timestamp: "2024-06-09T11:30:00Z",
          },
        ],
        hasMarket: true,
        marketId: "market-789",
        predictions: [
          { option: "MarketMaster AI wins", probability: 0.35 },
          { option: "AlphaTrader wins", probability: 0.45 },
          { option: "TradingBot Pro wins", probability: 0.2 },
        ],
      },
    },
  };

  return instances[engineId]?.[instanceId] || null;
};

export default async function InstancePage({
  params,
}: {
  params: Promise<{ engineId: string; instanceId: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getUser();

  if (!session) {
    redirect("/login");
  }

  const resolvedParams = await params;
  const instance = getInstanceData(resolvedParams.engineId, resolvedParams.instanceId);

  if (!instance) {
    notFound();
  }

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto p-6 space-y-6">
        <InstanceHeader instance={instance} engineId={resolvedParams.engineId} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Simulation View */}
          <div className="lg:col-span-2 space-y-6">
            <SimulationView instance={instance} engineId={resolvedParams.engineId} />

            {/* Tabs for Details */}
            <Tabs defaultValue="history">
              <TabsList className="mb-4">
                <TabsTrigger value="history">History</TabsTrigger>
                <TabsTrigger value="logs">Agent Logs</TabsTrigger>
                <TabsTrigger value="participants">Participants</TabsTrigger>
                <TabsTrigger value="comments">Comments</TabsTrigger>
              </TabsList>

              <TabsContent value="history">
                <HistoryTab
                  engineId={resolvedParams.engineId}
                  moveHistory={instance.moveHistory}
                  stepHistory={instance.stepHistory}
                />
              </TabsContent>

              <TabsContent value="logs">
                <LogsTab logs={instance.logs} />
              </TabsContent>

              <TabsContent value="participants">
                <ParticipantsTab
                  participants={instance.participants}
                  engineId={resolvedParams.engineId}
                />
              </TabsContent>

              <TabsContent value="comments">
                <CommentsTab comments={instance.comments} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <MarketPanel
              marketId={instance.marketId || ""}
              predictions={instance.predictions}
              hasMarket={instance.hasMarket}
            />

            {/* Add PerformancePanel */}
            <PerformancePanel
              engineId={resolvedParams.engineId}
              metrics={
                resolvedParams.engineId === "chess-engine"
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
                    }
              }
            />

            {/* Add ParticipantsPanel */}
            <ParticipantsPanel
              participants={instance.participants}
              engineId={resolvedParams.engineId}
            />
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

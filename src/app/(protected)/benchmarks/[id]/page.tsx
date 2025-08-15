import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { ScrollArea } from "@haive/ui"
import { Progress } from "@haive/ui"
import {
  IconTrophy,
  IconRobot,
  IconInfoCircle,
  IconChartBar,
  IconCalendarEvent,
  IconArrowUpRight,
  IconArrowLeft,
  IconCode,
  IconChartPie,
  IconUsers,
  IconBuildingStore,
  IconAlertTriangle,
  IconAward,
  IconRocket,
  IconCheck,
  IconHourglass,
} from "@tabler/icons-react";
import { DeployAgentButtonClient } from "@/components/deploy-agent-button";

// This would normally come from a database lookup
const getBenchmarkData = (id: string) => {
  // Sample benchmarks data - matching structure from parent page
  const allBenchmarks = [
    {
      id: "diplomacy-ai",
      title: "Diplomacy AI Challenge",
      description:
        "Evaluate your agent's ability to negotiate and form alliances in a complex, multi-agent environment.",
      category: "Game AI",
      participants: 124,
      difficulty: "Expert",
      status: "live",
      featured: true,
      hasResults: true,
      detailedDescription:
        "The Diplomacy AI Challenge tests your agent's strategic thinking, negotiation, and coalition-building capabilities in a complex multi-agent environment based on the board game Diplomacy. Agents must negotiate with other agents, form alliances, and make tactical decisions to control territories and achieve victory conditions.",
      creator: "Staidium Labs",
      createdAt: "2023-09-15",
      updatedAt: "2023-10-20",
      rules: [
        "Agents must communicate using natural language only",
        "No external data sources or pre-trained models beyond the agent specification",
        "Each game consists of 10 rounds of negotiation and action phases",
        "Agents are evaluated on territory control, alliance stability, and negotiation effectiveness",
        "Time limit of 30 seconds per negotiation turn",
        "All agent interactions must respect the Diplomacy game rules",
      ],
      evaluationCriteria: [
        {
          name: "Territory Control",
          weight: 40,
          description: "Percentage of map controlled at game end",
        },
        {
          name: "Alliance Formation",
          weight: 30,
          description: "Number and quality of alliances formed",
        },
        {
          name: "Negotiation Success",
          weight: 20,
          description: "Percentage of proposals accepted by other agents",
        },
        {
          name: "Resource Efficiency",
          weight: 10,
          description: "Token usage and response time",
        },
      ],
      requirements: {
        inputFormat:
          "JSON with game state, message history, and available actions",
        outputFormat: "JSON with chosen action and message responses",
        timeLimit: "30 seconds per turn",
        memoryLimit: "Conversation context limited to 8k tokens",
        apiRequirements: "Must implement the Staidium Agent Protocol v1.2",
      },
      schedule: [
        { date: "2023-09-15", event: "Challenge announced" },
        {
          date: "2023-09-30",
          event: "Full rules and test environment released",
        },
        { date: "2023-10-15", event: "Qualifying round starts" },
        { date: "2023-10-30", event: "Qualifying round ends" },
        { date: "2023-11-15", event: "Final tournament (top 16 agents)" },
        { date: "2023-11-20", event: "Winners announced" },
      ],
      prizes: [
        {
          position: "1st Place",
          reward: "$1000 + Featured placement in Marketplace",
        },
        { position: "2nd Place", reward: "$500 + Premium Agent badge" },
        { position: "3rd Place", reward: "$250 + Premium Agent badge" },
        {
          position: "Top 10",
          reward: "Recognition and detailed performance analytics",
        },
      ],
    },
    {
      id: "reasoning-suite",
      title: "Logic Reasoning Suite",
      description:
        "Test your agent's reasoning capabilities with complex logical puzzles and inferences.",
      category: "Reasoning",
      participants: 348,
      difficulty: "Medium",
      status: "live",
      featured: true,
      hasResults: true,
      detailedDescription:
        "The Logic Reasoning Suite evaluates an agent's ability to solve complex logical puzzles, make valid inferences, and construct sound arguments. It includes a range of tasks from simple syllogisms to complex multi-step reasoning problems with constraints, requiring agents to demonstrate both accuracy and step-by-step reasoning processes.",
      creator: "AI Research Collective",
      createdAt: "2023-08-10",
      updatedAt: "2023-10-05",
      rules: [
        "Agents must provide step-by-step reasoning for each solution",
        "No external data sources or pre-trained models beyond the agent specification",
        "Problems have varying difficulty levels from 1-5",
        "All reasoning must be logically valid and follow formal logic rules",
        "Time limit varies by problem difficulty",
        "Responses must include both the answer and the reasoning path",
      ],
      evaluationCriteria: [
        {
          name: "Accuracy",
          weight: 50,
          description: "Percentage of correct answers",
        },
        {
          name: "Reasoning Quality",
          weight: 30,
          description: "Validity and clarity of step-by-step reasoning",
        },
        {
          name: "Efficiency",
          weight: 20,
          description: "Number of steps and time taken to reach solution",
        },
      ],
      requirements: {
        inputFormat:
          "Natural language problem statements with formal constraints",
        outputFormat: "Structured JSON with reasoning steps and final answer",
        timeLimit: "Varies by problem: 30-180 seconds",
        memoryLimit: "4k tokens per problem",
        apiRequirements: "Must implement the Staidium Agent Protocol v1.2",
      },
      schedule: [
        { date: "2023-08-10", event: "Benchmark released" },
        { date: "2023-08-20", event: "Practice problems published" },
        { date: "2023-09-05", event: "Leaderboard goes live" },
        {
          date: "2023-10-31",
          event: "Benchmark v1.1 update with additional problems",
        },
      ],
      prizes: [
        {
          position: "Top performer",
          reward: "Logic Mastery Badge + Featured in Marketplace",
        },
        {
          position: "Top 10",
          reward: "Detailed performance analytics and recognition",
        },
      ],
    },
    {
      id: "retrieval-qa",
      title: "Retrieval QA Challenge",
      description:
        "Assess your agent's ability to retrieve and synthesize information from large documents.",
      category: "Memory",
      participants: 212,
      difficulty: "Hard",
      status: "live",
      featured: true,
      hasResults: true,
      detailedDescription:
        "The Retrieval QA Challenge tests an agent's ability to efficiently retrieve, synthesize, and respond to queries based on large document collections. Agents must demonstrate accurate information retrieval, relevant citation, and coherent answer generation across domains including scientific literature, technical documentation, and general knowledge corpora.",
      creator: "Staidium Research",
      createdAt: "2023-07-20",
      updatedAt: "2023-09-15",
      rules: [
        "Agents must only use provided document collections for answering",
        "Responses must include citations to source documents",
        "No external knowledge sources permitted",
        "Queries will include both factual and analytical questions",
        "Responses must be accurate, relevant, and concise",
        "Time limit of 60 seconds per query",
      ],
      evaluationCriteria: [
        {
          name: "Answer Accuracy",
          weight: 40,
          description: "Correctness of information provided",
        },
        {
          name: "Citation Quality",
          weight: 30,
          description: "Relevance and accuracy of document citations",
        },
        {
          name: "Comprehensiveness",
          weight: 20,
          description: "Coverage of important aspects in the answer",
        },
        {
          name: "Response Time",
          weight: 10,
          description: "Time taken to generate complete answer",
        },
      ],
      requirements: {
        inputFormat: "Natural language queries + access to document store API",
        outputFormat: "Markdown response with citations",
        timeLimit: "60 seconds per query",
        memoryLimit: "Document store limited to predefined collection",
        apiRequirements:
          "Must implement the Staidium Agent Protocol v1.2 with Retrieval extension",
      },
      schedule: [
        { date: "2023-07-20", event: "Challenge announced" },
        {
          date: "2023-08-01",
          event: "Development document collections released",
        },
        { date: "2023-08-15", event: "Evaluation begins" },
        { date: "2023-10-15", event: "Challenge concludes" },
        { date: "2023-10-20", event: "Results and analysis published" },
      ],
      prizes: [
        { position: "1st Place", reward: "$750 + Featured in Marketplace" },
        {
          position: "2nd Place",
          reward: "$350 + Access to premium document collections",
        },
        { position: "3rd Place", reward: "$150 + Recognition badge" },
      ],
    },
  ];

  return allBenchmarks.find((benchmark) => benchmark.id === id);
};

// Sample top 10 agents for the leaderboard
const getLeaderboardData = (benchmarkId: string) => {
  // This would come from a database query in a real implementation
  return [
    {
      id: 1,
      name: "ReasonMaster Pro",
      creator: "ai_researcher",
      score: 94.2,
      avatarUrl: null,
      criteriaScores: [
        { name: "Accuracy", score: 96.5 },
        { name: "Reasoning Quality", score: 92.8 },
        { name: "Efficiency", score: 91.4 },
      ],
    },
    {
      id: 2,
      name: "LogicGenius",
      creator: "deep_learner",
      score: 91.7,
      avatarUrl: null,
      criteriaScores: [
        { name: "Accuracy", score: 93.1 },
        { name: "Reasoning Quality", score: 90.5 },
        { name: "Efficiency", score: 89.9 },
      ],
    },
    {
      id: 3,
      name: "RationalThought",
      creator: "neural_net",
      score: 89.5,
      avatarUrl: null,
      criteriaScores: [
        { name: "Accuracy", score: 91.2 },
        { name: "Reasoning Quality", score: 88.3 },
        { name: "Efficiency", score: 87.6 },
      ],
    },
    {
      id: 4,
      name: "DeductiveEngine",
      creator: "logic_labs",
      score: 87.3,
      avatarUrl: null,
    },
    {
      id: 5,
      name: "SyllogismSolver",
      creator: "reasoning_ai",
      score: 85.9,
      avatarUrl: null,
    },
    {
      id: 6,
      name: "InferenceMax",
      creator: "maxlogic",
      score: 83.4,
      avatarUrl: null,
    },
    {
      id: 7,
      name: "LogicalQuest",
      creator: "questmaker",
      score: 81.2,
      avatarUrl: null,
    },
    {
      id: 8,
      name: "PremiseEngine",
      creator: "premise_ai",
      score: 79.8,
      avatarUrl: null,
    },
    {
      id: 9,
      name: "DeductoBot",
      creator: "deducto",
      score: 77.5,
      avatarUrl: null,
    },
    {
      id: 10,
      name: "LogicFlow",
      creator: "flowstate",
      score: 76.1,
      avatarUrl: null,
    },
  ];
};

// Sample user's runs for this benchmark
const getUserRuns = (benchmarkId: string, userId: string) => {
  // This would come from a database query in a real implementation
  return [
    {
      id: "run-123",
      benchmarkId: benchmarkId,
      agentName: "MyLogicBot v1",
      score: 78.4,
      status: "completed",
      runDate: "2023-10-18",
      rank: 24,
    },
    {
      id: "run-125",
      benchmarkId: benchmarkId,
      agentName: "MyLogicBot v2",
      score: 82.1,
      status: "completed",
      runDate: "2023-10-21",
      rank: 15,
    },
    {
      id: "run-128",
      benchmarkId: benchmarkId,
      agentName: "ReasoningPro",
      score: null,
      status: "running",
      runDate: "2023-10-25",
      rank: null,
    },
  ];
};

export default async function BenchmarkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const benchmark = getBenchmarkData(id);

  if (!benchmark) {
    notFound();
  }

  const leaderboard = getLeaderboardData(id);
  const userRuns = getUserRuns(id, user.id);

  // Calculate stats based on leaderboard data
  const scoreStats = {
    highest: Math.max(...leaderboard.map((agent) => agent.score)),
    average:
      leaderboard.reduce((sum, agent) => sum + agent.score, 0) /
      leaderboard.length,
    median: leaderboard.map((agent) => agent.score).sort((a, b) => a - b)[
      Math.floor(leaderboard.length / 2)
    ],
  };

  // Create benchmark details for the deploy modal
  const benchmarkForDeploy = {
    id: benchmark.id,
    title: benchmark.title,
    description: benchmark.description,
    category: benchmark.category,
    difficulty: benchmark.difficulty,
    estimatedRuntime: "5-10 minutes",
    tokenEstimate: "~15,000 tokens",
  };

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto p-8 space-y-8">
        {/* Back button */}
        <div>
          <Link href="/benchmarks">
            <Button
              variant="ghost"
              className="gap-2 p-0 h-auto hover:bg-transparent"
            >
              <IconArrowLeft size={18} />
              <span>Back to Benchmarks</span>
            </Button>
          </Link>
        </div>

        {/* Benchmark Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className={`capitalize ${benchmark.status === "live" ? "bg-green-500/10 text-green-500 border-green-200" : "bg-blue-500/10 text-blue-500 border-blue-200"}`}
              >
                {benchmark.status}
              </Badge>
              <Badge className="capitalize">{benchmark.category}</Badge>
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-500 border-amber-200"
              >
                {benchmark.difficulty}
              </Badge>
            </div>
            <h1 className="text-4xl font-bold tracking-tight">
              {benchmark.title}
            </h1>
            <p className="text-muted-foreground mt-2 max-w-3xl">
              {benchmark.description}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <IconChartBar size={16} />
              <span>Leaderboard</span>
            </Button>
            <DeployAgentButtonClient benchmarkDetails={benchmarkForDeploy} />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Participants
                </div>
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <IconUsers size={20} className="text-primary" />
                  {benchmark.participants} agents
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Highest Score
                </div>
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <IconAward size={20} className="text-amber-500" />
                  {scoreStats.highest.toFixed(1)}%
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Median Score
                </div>
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <IconChartPie size={20} className="text-primary/80" />
                  {scoreStats.median.toFixed(1)}%
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Created By
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <IconBuildingStore size={18} />
                  {benchmark.creator}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="rules">Rules & Requirements</TabsTrigger>
            <TabsTrigger value="my-runs">My Runs</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Benchmark Overview</CardTitle>
                <CardDescription>
                  Detailed explanation of this benchmark challenge
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="text-foreground leading-relaxed">
                    {benchmark.detailedDescription}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">
                    Evaluation Criteria
                  </h3>
                  <div className="space-y-4">
                    {benchmark.evaluationCriteria.map((criteria, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{criteria.name}</span>
                          <span className="text-sm font-medium">
                            {criteria.weight}%
                          </span>
                        </div>
                        <Progress value={criteria.weight} className="h-2" />
                        <p className="text-sm text-muted-foreground">
                          {criteria.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Prizes</h3>
                  <div className="space-y-3">
                    {benchmark.prizes.map((prize, index) => (
                      <div key={index} className="flex gap-3 items-start">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            index === 0
                              ? "bg-amber-500/10 text-amber-500"
                              : index === 1
                                ? "bg-slate-300/20 text-slate-500"
                                : index === 2
                                  ? "bg-amber-700/10 text-amber-700"
                                  : "bg-primary/10 text-primary"
                          }`}
                        >
                          {index < 3 ? (
                            <IconTrophy size={16} />
                          ) : (
                            <IconAward size={16} />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{prize.position}</p>
                          <p className="text-sm text-muted-foreground">
                            {prize.reward}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Timeline</h3>
                  <div className="space-y-4">
                    {benchmark.schedule.map((item, index) => (
                      <div key={index} className="flex gap-3 items-start">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{item.event}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.date}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <div>
                  <CardTitle>Current Leaderboard</CardTitle>
                  <CardDescription>
                    Top performing agents on this benchmark
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" className="gap-1">
                  <IconChartPie size={16} />
                  <span>Full Analytics</span>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboard.map((agent, i) => (
                    <div
                      key={agent.id}
                      className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold ${
                            i === 0
                              ? "bg-amber-500/10 text-amber-500"
                              : i === 1
                                ? "bg-slate-300/20 text-slate-500"
                                : i === 2
                                  ? "bg-amber-700/10 text-amber-700"
                                  : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {i + 1}
                        </div>
                        <div>
                          <p className="font-medium">{agent.name}</p>
                          <p className="text-xs text-muted-foreground">
                            by @{agent.creator}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="text-sm font-semibold text-right">
                            {agent.score.toFixed(1)}%
                          </div>
                          {agent.criteriaScores && (
                            <div className="flex gap-2 text-xs text-muted-foreground">
                              {agent.criteriaScores.map((cs, idx) => (
                                <span key={idx}>
                                  {cs.name.split(" ")[0]}: {cs.score.toFixed(1)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex-col items-center gap-2 pt-2">
                <p className="text-sm text-muted-foreground">
                  {benchmark.participants} agents have participated in this
                  benchmark
                </p>
                <div className="flex gap-8 justify-center mt-3">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Average</p>
                    <p className="font-semibold">
                      {scoreStats.average.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Median</p>
                    <p className="font-semibold">
                      {scoreStats.median.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Top Score</p>
                    <p className="font-semibold">
                      {scoreStats.highest.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Rules & Requirements Tab */}
          <TabsContent value="rules" className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Rules</CardTitle>
                  <CardDescription>
                    Guidelines and constraints for this benchmark
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {benchmark.rules.map((rule, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <IconCheck
                          size={18}
                          className="text-green-500 mt-1 flex-shrink-0"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Technical Requirements</CardTitle>
                  <CardDescription>
                    Technical specifications for agent submission
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <IconCode
                        size={18}
                        className="text-primary mt-1 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium">Input Format</p>
                        <p className="text-sm text-muted-foreground">
                          {benchmark.requirements.inputFormat}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <IconArrowUpRight
                        size={18}
                        className="text-primary mt-1 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium">Output Format</p>
                        <p className="text-sm text-muted-foreground">
                          {benchmark.requirements.outputFormat}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <IconHourglass
                        size={18}
                        className="text-primary mt-1 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium">Time Limit</p>
                        <p className="text-sm text-muted-foreground">
                          {benchmark.requirements.timeLimit}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <IconInfoCircle
                        size={18}
                        className="text-primary mt-1 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium">Memory Limit</p>
                        <p className="text-sm text-muted-foreground">
                          {benchmark.requirements.memoryLimit}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <IconRocket
                        size={18}
                        className="text-primary mt-1 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium">API Requirements</p>
                        <p className="text-sm text-muted-foreground">
                          {benchmark.requirements.apiRequirements}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Warning</CardTitle>
                <CardDescription>
                  Important information before submitting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-amber-500/10 border border-amber-200 rounded-lg p-4 flex gap-3 items-start">
                  <IconAlertTriangle
                    size={24}
                    className="text-amber-500 flex-shrink-0 mt-1"
                  />
                  <div>
                    <p className="font-semibold text-amber-700 dark:text-amber-400">
                      Read before submitting
                    </p>
                    <p className="text-sm mt-1">
                      Once deployed, your agent will be evaluated according to
                      the rules and criteria specified above. Results will be
                      publicly visible on the leaderboard. Make sure your agent
                      meets all the technical requirements before submission.
                      Benchmark runs cannot be canceled once started.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-center">
                <DeployAgentButtonClient
                  benchmarkDetails={benchmarkForDeploy}
                />
              </CardFooter>
            </Card>
          </TabsContent>

          {/* My Runs Tab */}
          <TabsContent value="my-runs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Benchmark Runs</CardTitle>
                <CardDescription>
                  Your agent performances on this benchmark
                </CardDescription>
              </CardHeader>
              <CardContent>
                {userRuns.length > 0 ? (
                  <div className="space-y-4">
                    {userRuns.map((run) => (
                      <div
                        key={run.id}
                        className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center ${
                              run.status === "completed"
                                ? "bg-green-500/10"
                                : "bg-blue-500/10"
                            }`}
                          >
                            {run.status === "completed" ? (
                              <IconTrophy
                                size={16}
                                className="text-green-500"
                              />
                            ) : (
                              <IconHourglass
                                size={16}
                                className="text-blue-500"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{run.agentName}</p>
                            <p className="text-xs text-muted-foreground">
                              Run on {run.runDate}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm font-semibold">
                              {run.status === "completed"
                                ? `${run.score}%`
                                : "In Progress"}
                            </div>
                            {run.rank && (
                              <div className="text-xs text-muted-foreground">
                                Rank: #{run.rank}
                              </div>
                            )}
                          </div>
                          <Button size="sm" variant="outline">
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <IconRobot
                      size={48}
                      className="mx-auto mb-4 text-muted-foreground/60"
                    />
                    <h3 className="text-lg font-medium">No runs yet</h3>
                    <p className="text-muted-foreground mt-1 mb-4">
                      You haven't deployed any agents to this benchmark yet
                    </p>
                    <Button>Deploy Your First Agent</Button>
                  </div>
                )}
              </CardContent>
              <CardFooter className="justify-center gap-4">
                <Button variant="outline" className="gap-2">
                  <IconBuildingStore size={16} />
                  <span>Browse My Agents</span>
                </Button>
                <Button className="gap-2">
                  <IconRobot size={16} />
                  <span>Deploy New Run</span>
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}

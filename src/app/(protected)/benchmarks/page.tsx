import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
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
import { Input } from "@haive/ui"
import { ScrollArea } from "@haive/ui"
import {
  IconTrophy,
  IconSearch,
  IconFilter,
  IconBrain,
  IconUsers,
  IconClock,
  IconStarFilled,
  IconRobot,
  IconChartBar,
  IconBuildingStore,
  IconArrowUpRight,
  IconChartPie,
  IconPencil,
  IconMoodSmile,
  IconDeviceGamepad2,
  IconMathFunction,
  IconDatabase,
  IconCode,
} from "@tabler/icons-react";

// Sample benchmark categories
const benchmarkCategories = [
  { id: "reasoning", name: "Reasoning", icon: <IconBrain size={18} /> },
  { id: "conversation", name: "Conversation", icon: <IconUsers size={18} /> },
  { id: "coding", name: "Coding", icon: <IconCode size={18} /> },
  { id: "math", name: "Mathematics", icon: <IconMathFunction size={18} /> },
  {
    id: "multimodal",
    name: "Multimodal",
    icon: <IconDeviceGamepad2 size={18} />,
  },
  { id: "memory", name: "Memory", icon: <IconDatabase size={18} /> },
  { id: "creative", name: "Creative", icon: <IconPencil size={18} /> },
  { id: "game", name: "Game AI", icon: <IconDeviceGamepad2 size={18} /> },
];

// Sample featured benchmarks
const featuredBenchmarks = [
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
  },
];

// Sample all benchmarks
const allBenchmarks = [
  ...featuredBenchmarks,
  {
    id: "writing-arena",
    title: "Creative Writing Arena",
    description:
      "Generate compelling stories and narratives based on varied prompts and constraints.",
    category: "Creative",
    participants: 186,
    difficulty: "Medium",
    status: "live",
    featured: false,
    hasResults: true,
  },
  {
    id: "code-competition",
    title: "Code Synthesis Competition",
    description:
      "Generate working code solutions for programming challenges across multiple languages.",
    category: "Coding",
    participants: 231,
    difficulty: "Hard",
    status: "live",
    featured: false,
    hasResults: true,
  },
  {
    id: "math-olympiad",
    title: "AI Math Olympiad",
    description:
      "Solve advanced mathematical problems requiring step-by-step reasoning.",
    category: "Mathematics",
    participants: 143,
    difficulty: "Expert",
    status: "live",
    featured: false,
    hasResults: true,
  },
  {
    id: "language-understanding",
    title: "Language Understanding Benchmark",
    description:
      "Assess comprehension, inference, and sentiment analysis across diverse texts.",
    category: "Reasoning",
    participants: 305,
    difficulty: "Medium",
    status: "live",
    featured: false,
    hasResults: true,
  },
  {
    id: "multimodal-reasoning",
    title: "Multimodal Reasoning Challenge",
    description:
      "Reason across text, images, and structured data to solve complex problems.",
    category: "Multimodal",
    participants: 98,
    difficulty: "Expert",
    status: "upcoming",
    featured: false,
    hasResults: false,
  },
  {
    id: "memory-marathon",
    title: "Memory Marathon",
    description:
      "Test your agent's long-term memory and retrieval capabilities over extended interactions.",
    category: "Memory",
    participants: 74,
    difficulty: "Hard",
    status: "upcoming",
    featured: false,
    hasResults: false,
  },
];

// Sample top agents on leaderboard
const topAgents = [
  {
    id: 1,
    name: "ReasonMaster Pro",
    benchmark: "Logic Reasoning Suite",
    score: 94.2,
    creator: "ai_researcher",
  },
  {
    id: 2,
    name: "DiplomacyKing",
    benchmark: "Diplomacy AI Challenge",
    score: 91.7,
    creator: "game_theory",
  },
  {
    id: 3,
    name: "MemoryPro",
    benchmark: "Retrieval QA Challenge",
    score: 89.5,
    creator: "neural_net",
  },
  {
    id: 4,
    name: "CodeMaster",
    benchmark: "Code Synthesis Competition",
    score: 88.3,
    creator: "dev_ninja",
  },
  {
    id: 5,
    name: "CreativeGenius",
    benchmark: "Creative Writing Arena",
    score: 87.6,
    creator: "novelist_ai",
  },
];

// Sample user's benchmark runs
const myBenchmarkRuns = [
  {
    id: "run-123",
    benchmarkId: "diplomacy-ai",
    benchmarkName: "Diplomacy AI Challenge",
    agentName: "MyNegotiator v2",
    score: 78.4,
    status: "completed",
    runDate: "2023-10-23",
  },
  {
    id: "run-124",
    benchmarkId: "reasoning-suite",
    benchmarkName: "Logic Reasoning Suite",
    agentName: "LogicBot",
    score: 82.1,
    status: "completed",
    runDate: "2023-10-21",
  },
  {
    id: "run-125",
    benchmarkId: "code-competition",
    benchmarkName: "Code Synthesis Competition",
    agentName: "CodeWizard",
    score: null,
    status: "running",
    runDate: "2023-10-25",
  },
];

export default function BenchmarksPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Benchmarks</h1>
      <p className="text-muted-foreground text-lg">
        Test your agents against standardized performance metrics
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        <div className="bg-card rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-2">Logic Reasoning Suite</h2>
          <p className="text-muted-foreground mb-4">
            Test your agent's logical reasoning capabilities
          </p>
          <div className="flex justify-between items-center text-sm mb-4">
            <span>
              Difficulty: <span className="font-medium">Medium</span>
            </span>
            <span>
              Participation: <span className="font-medium">348</span>
            </span>
          </div>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md w-full">
            Run Benchmark
          </button>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-2">Diplomacy AI Challenge</h2>
          <p className="text-muted-foreground mb-4">
            Strategic negotiation and coalition formation
          </p>
          <div className="flex justify-between items-center text-sm mb-4">
            <span>
              Difficulty: <span className="font-medium">Expert</span>
            </span>
            <span>
              Participation: <span className="font-medium">124</span>
            </span>
          </div>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md w-full">
            Run Benchmark
          </button>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-2">Retrieval QA Challenge</h2>
          <p className="text-muted-foreground mb-4">
            Test information retrieval and question answering
          </p>
          <div className="flex justify-between items-center text-sm mb-4">
            <span>
              Difficulty: <span className="font-medium">Hard</span>
            </span>
            <span>
              Participation: <span className="font-medium">215</span>
            </span>
          </div>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md w-full">
            Run Benchmark
          </button>
        </div>
      </div>
    </div>
  );
}

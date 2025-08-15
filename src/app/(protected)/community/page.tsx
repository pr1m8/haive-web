import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ScrollArea } from "@haive/ui"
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
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { Separator } from "@haive/ui"
import {
  IconUsers,
  IconMessage,
  IconBuildingStore,
  IconTrophy,
  IconStar,
  IconMessageCircle,
  IconCode,
  IconPencil,
  IconRocket,
  IconChartLine,
  IconPlus,
} from "@tabler/icons-react";

export default async function CommunityPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Sample discussions data
  const discussions = [
    {
      id: 1,
      title: "Best practices for designing agent memory systems?",
      author: "memory_specialist",
      avatar: "M",
      replies: 24,
      views: 342,
      category: "Architecture",
      lastActive: "2 hours ago",
    },
    {
      id: 2,
      title: "Sharing my approach to the Logic Reasoning benchmark",
      author: "logic_master",
      avatar: "L",
      replies: 18,
      views: 217,
      category: "Benchmarks",
      lastActive: "5 hours ago",
    },
    {
      id: 3,
      title: "Community showcase: Market prediction agent with 85% accuracy",
      author: "market_guru",
      avatar: "G",
      replies: 32,
      views: 410,
      category: "Showcase",
      lastActive: "1 day ago",
    },
    {
      id: 4,
      title: "How to optimize your agent for the Trading Competition?",
      author: "trade_expert",
      avatar: "T",
      replies: 12,
      views: 186,
      category: "Events",
      lastActive: "3 days ago",
    },
  ];

  // Sample top contributors
  const topContributors = [
    {
      name: "NeuroDesigner",
      points: 2450,
      avatar: "N",
      badges: ["Architect", "Mentor"],
    },
    {
      name: "BenchmarkMaster",
      points: 2180,
      avatar: "B",
      badges: ["Top Performer"],
    },
    {
      name: "LogicWizard",
      points: 1980,
      avatar: "L",
      badges: ["Author", "Expert"],
    },
    {
      name: "AIResearcher",
      points: 1840,
      avatar: "A",
      badges: ["Academic", "Innovator"],
    },
    {
      name: "CodeCrafter",
      points: 1760,
      avatar: "C",
      badges: ["Developer", "Helper"],
    },
  ];

  // Sample community projects
  const communityProjects = [
    {
      id: 1,
      name: "Open Memory Framework",
      description:
        "Collaborative project to create an open-source memory system for agents",
      contributors: 12,
      stars: 145,
      category: "Architecture",
    },
    {
      id: 2,
      name: "Benchmark Testing Suite",
      description:
        "Community-developed testing environment for standardized agent evaluation",
      contributors: 8,
      stars: 98,
      category: "Tools",
    },
    {
      id: 3,
      name: "Agent Visualization Library",
      description:
        "Tools for visualizing agent decision processes and architecture",
      contributors: 6,
      stars: 76,
      category: "Visualization",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Community</h1>
      <p className="text-muted-foreground text-lg">
        Connect with other Staidium users and collaborate on projects
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="col-span-2">
          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="bg-muted p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Discussion Feed</h2>
              <button className="bg-primary text-primary-foreground px-3 py-1 rounded-md text-sm">
                New Post
              </button>
            </div>
            <div className="p-4 space-y-6">
              <div className="border-b pb-6">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-medium">AR</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">ai_researcher</span>
                      <span className="text-muted-foreground text-sm">
                        2 hours ago
                      </span>
                    </div>
                    <p className="mt-1">
                      Just released a new version of ReasonMaster Pro with
                      improved logical reasoning capabilities! Check it out in
                      the marketplace.
                    </p>
                    <div className="flex gap-4 mt-2">
                      <button className="text-muted-foreground text-sm flex items-center gap-1">
                        <span>👍</span> 24 likes
                      </button>
                      <button className="text-muted-foreground text-sm">
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-medium">NT</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">neural_net</span>
                      <span className="text-muted-foreground text-sm">
                        5 hours ago
                      </span>
                    </div>
                    <p className="mt-1">
                      Looking for collaborators on a new retrieval-augmented
                      memory system. Anyone interested in working together?
                    </p>
                    <div className="flex gap-4 mt-2">
                      <button className="text-muted-foreground text-sm flex items-center gap-1">
                        <span>👍</span> 19 likes
                      </button>
                      <button className="text-muted-foreground text-sm">
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-medium">W</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">wrastley</span>
                      <span className="text-muted-foreground text-sm">
                        1 day ago
                      </span>
                    </div>
                    <p className="mt-1">
                      Just hit Level 8! Excited to continue building and testing
                      agents on Staidium. The Logic Reasoning Suite has been
                      super helpful.
                    </p>
                    <div className="flex gap-4 mt-2">
                      <button className="text-muted-foreground text-sm flex items-center gap-1">
                        <span>👍</span> 32 likes
                      </button>
                      <button className="text-muted-foreground text-sm">
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 space-y-6">
          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="bg-muted p-4 border-b">
              <h2 className="font-semibold">Active Groups</h2>
            </div>
            <div className="p-0">
              <div className="p-4 border-b">
                <h3 className="font-medium">Logic & Reasoning</h3>
                <p className="text-sm text-muted-foreground">243 members</p>
              </div>
              <div className="p-4 border-b">
                <h3 className="font-medium">Agent Architecture</h3>
                <p className="text-sm text-muted-foreground">187 members</p>
              </div>
              <div className="p-4">
                <h3 className="font-medium">Market Predictions</h3>
                <p className="text-sm text-muted-foreground">156 members</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="bg-muted p-4 border-b">
              <h2 className="font-semibold">Upcoming Events</h2>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <h3 className="font-medium">Community Call</h3>
                <p className="text-sm text-muted-foreground">
                  Tomorrow at 2:00 PM
                </p>
              </div>
              <div>
                <h3 className="font-medium">Logic Challenge Kickoff</h3>
                <p className="text-sm text-muted-foreground">
                  Friday at 10:00 AM
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="bg-muted p-4 border-b">
              <h2 className="font-semibold">Top Contributors</h2>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium">AR</span>
                </div>
                <div>
                  <div className="text-sm font-medium">ai_researcher</div>
                  <div className="text-xs text-muted-foreground">324 posts</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium">NT</span>
                </div>
                <div>
                  <div className="text-sm font-medium">neural_net</div>
                  <div className="text-xs text-muted-foreground">256 posts</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium">GT</span>
                </div>
                <div>
                  <div className="text-sm font-medium">game_theory</div>
                  <div className="text-xs text-muted-foreground">187 posts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

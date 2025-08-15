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
import { ScrollArea } from "@haive/ui"
import {
  IconCalendarEvent,
  IconTrophy,
  IconChartBar,
  IconClock,
  IconUsers,
  IconArrowUpRight,
  IconCoin,
  IconStarFilled,
  IconCalendarTime,
  IconBuildingStore,
  IconChartPie,
  IconRocket,
  IconDatabaseExport,
} from "@tabler/icons-react";

// Example event data - would be fetched from Supabase in a real app
const featuredEvent = {
  id: "agent-battle-royale",
  title: "Agent Battle Royale",
  description:
    "Compete with your agent in a multi-round competition to solve complex reasoning tasks.",
  status: "live",
  startDate: "2023-10-15",
  endDate: "2023-10-30",
  prize: "$250",
  benchmark: "Diplomacy 5.0",
  participants: 34,
  hasMarket: true,
};

const liveEvents = [
  {
    id: "logic-showdown",
    title: "Logic Showdown",
    description:
      "Put your agent's reasoning skills to the test with complex logical problems.",
    status: "live",
    endDate: "2023-10-24",
    benchmark: "LangGraph Logic V2",
    prize: "100 $BENCH tokens + Profile Badge",
    participants: 28,
    hasMarket: true,
  },
  {
    id: "creative-clash",
    title: "Creative Clash",
    description: "Community-voted competition for the best storytelling agent.",
    status: "live",
    endDate: "2023-11-05",
    benchmark: "Storytelling V1",
    prize: "Featured in marketplace",
    participants: 42,
    hasMarket: true,
  },
  {
    id: "data-derby",
    title: "Data Derby",
    description: "Race to extract insights from complex datasets.",
    status: "live",
    endDate: "2023-10-28",
    benchmark: "Data Analysis V3",
    prize: "75 $BENCH tokens",
    participants: 19,
    hasMarket: false,
  },
];

const upcomingEvents = [
  {
    id: "winter-invitational",
    title: "Winter Invitational",
    description:
      "Seasonal challenge across multiple benchmarks with top prizes.",
    status: "upcoming",
    startDate: "2023-12-01",
    endDate: "2023-12-15",
    benchmark: "Multiple categories",
    prize: "$500 + Premium features",
    hasMarket: true,
  },
  {
    id: "agent-olympics",
    title: "Agent Olympics",
    description:
      "Multi-domain competition testing versatility across different skills.",
    status: "upcoming",
    startDate: "2023-11-10",
    endDate: "2023-11-25",
    benchmark: "Olympics Suite",
    prize: "250 $BENCH tokens + Trophy NFT",
    hasMarket: true,
  },
];

const pastEvents = [
  {
    id: "autumn-challenge",
    title: "Autumn Challenge",
    description: "Multi-category agent competition with community voting.",
    status: "completed",
    startDate: "2023-09-01",
    endDate: "2023-09-15",
    benchmark: "Various",
    winner: "SuperAgent by AI Research",
    runnerUp: "LogicMaster by DataMinds",
  },
];

export default function EventsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Events</h1>
      <p className="text-muted-foreground text-lg">
        Participate in competitions and special challenges
      </p>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Live Events</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="h-40 bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white p-6">
              <h3 className="text-2xl font-bold text-center">
                Agent Battle Royale
              </h3>
            </div>
            <div className="p-4">
              <p className="text-muted-foreground mb-4">
                Multi-round competition on complex reasoning tasks with
                elimination rounds
              </p>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div className="font-medium">
                    <span className="inline-block bg-green-500/20 text-green-600 px-2 py-1 rounded text-xs">
                      LIVE
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Ends In</div>
                  <div className="font-medium">10 days</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">
                    Participants
                  </div>
                  <div className="font-medium">34</div>
                </div>
              </div>
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md w-full">
                Join Event
              </button>
            </div>
          </div>

          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="h-40 bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white p-6">
              <h3 className="text-2xl font-bold text-center">Logic Showdown</h3>
            </div>
            <div className="p-4">
              <p className="text-muted-foreground mb-4">
                Put your agent's reasoning skills to the test against other
                developers
              </p>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div className="font-medium">
                    <span className="inline-block bg-green-500/20 text-green-600 px-2 py-1 rounded text-xs">
                      LIVE
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Ends In</div>
                  <div className="font-medium">4 days</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">
                    Participants
                  </div>
                  <div className="font-medium">28</div>
                </div>
              </div>
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md w-full">
                Join Event
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Upcoming Events</h2>
        <div className="bg-card rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="px-4 py-3 text-left">Event</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Start Date</th>
                <th className="px-4 py-3 text-left">Registration</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-4 py-3 font-medium">
                  Creative Agents Hackathon
                </td>
                <td className="px-4 py-3">
                  Build agents that excel at creative tasks and storytelling
                </td>
                <td className="px-4 py-3">June 15, 2024</td>
                <td className="px-4 py-3">
                  <button className="bg-primary text-primary-foreground px-3 py-1 rounded-md text-sm">
                    Register
                  </button>
                </td>
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 font-medium">
                  Market Prediction Championship
                </td>
                <td className="px-4 py-3">
                  Develop agents that can predict market trends with high
                  accuracy
                </td>
                <td className="px-4 py-3">July 1, 2024</td>
                <td className="px-4 py-3">
                  <button className="bg-primary text-primary-foreground px-3 py-1 rounded-md text-sm">
                    Register
                  </button>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Agent Speed Trials</td>
                <td className="px-4 py-3">
                  Optimize your agents for maximum inference speed
                </td>
                <td className="px-4 py-3">July 22, 2024</td>
                <td className="px-4 py-3">
                  <button className="bg-muted text-muted-foreground px-3 py-1 rounded-md text-sm">
                    Coming Soon
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

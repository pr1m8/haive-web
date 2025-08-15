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
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { ScrollArea } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import {
  IconCalendarEvent,
  IconTrophy,
  IconChartBar,
  IconCalendarTime,
  IconUsers,
  IconCoin,
  IconInfoCircle,
  IconArrowLeft,
  IconUserCheck,
} from "@tabler/icons-react";
import { getUserParticipationStatus } from "@/app/actions/events";
import Link from "next/link";

// This would normally be fetched from the database
const eventData = {
  id: "agent-battle-royale",
  title: "Agent Battle Royale",
  description:
    "Compete with your agent in a multi-round competition to solve complex reasoning tasks. This event tests your agent's ability to reason through complex problems, plan effectively, and adapt to changing scenarios. Winners will receive cash prizes and recognition in the Staidium community.",
  status: "live",
  startDate: "2023-10-15",
  endDate: "2023-10-30",
  prize: "$250",
  benchmark: "Diplomacy 5.0",
  participants: 34,
  hasMarket: true,
  rules: [
    "Agents must be submitted before the deadline",
    "Each agent will compete in 5 rounds of increasing difficulty",
    "Agents are evaluated on accuracy, efficiency, and reasoning quality",
    "Use of external tools and APIs is permitted within specified limits",
    "Finalists will compete in a live-streamed championship round",
  ],
  schedule: [
    { date: "2023-10-15", event: "Competition starts" },
    { date: "2023-10-20", event: "First elimination round" },
    { date: "2023-10-25", event: "Second elimination round" },
    { date: "2023-10-30", event: "Final championship" },
  ],
  leaderboard: [
    { rank: 1, agent: "ReasonMaster Pro", user: "ai_researcher", score: 92.5 },
    { rank: 2, agent: "LogicBot 3000", user: "deep_learner", score: 89.7 },
    { rank: 3, agent: "ThinkTank", user: "neural_net", score: 85.3 },
    { rank: 4, agent: "CognitoX", user: "data_scientist", score: 82.8 },
    { rank: 5, agent: "DeductionEngine", user: "prompt_engineer", score: 80.1 },
  ],
};

export default async function EventDetailPage({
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

  // In a real application, we would fetch the event data from Supabase
  // const { data: event } = await supabase.from('events').select('*').eq('id', id).single();
  const event = eventData; // Using mock data for now

  // Check if the user is participating in this event
  const participationStatus = await getUserParticipationStatus(id);

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto p-8 space-y-8">
        {/* Back button */}
        <div>
          <Link href="/events">
            <Button
              variant="ghost"
              className="gap-2 p-0 h-auto hover:bg-transparent"
            >
              <IconArrowLeft size={18} />
              <span>Back to Events</span>
            </Button>
          </Link>
        </div>

        {/* Event Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className="px-2 py-1 bg-green-500/10 text-green-500 border-green-200"
              >
                Live
              </Badge>
              {event.hasMarket && (
                <Badge variant="outline" className="px-2 py-1 bg-primary/5">
                  Prediction Market
                </Badge>
              )}
            </div>
            <h1 className="text-4xl font-bold tracking-tight">{event.title}</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              {event.description}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {participationStatus.isParticipating ? (
              <>
                <Badge variant="outline" className="gap-1">
                  <IconUserCheck size={14} />
                  <span>Participating</span>
                </Badge>
                <Button variant="outline">View My Submission</Button>
              </>
            ) : (
              <Button size="lg">Enter Event</Button>
            )}
          </div>
        </div>

        {/* Event Details Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Prize
                </div>
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <IconCoin size={20} className="text-amber-500" />
                  {event.prize}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Benchmark
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <IconTrophy size={18} className="text-primary" />
                  {event.benchmark}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Ends In
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <IconCalendarTime size={18} />
                  10 days
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1.5">
                <div className="text-sm font-medium text-muted-foreground">
                  Participants
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <IconUsers size={18} />
                  {event.participants} agents
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Event Tabs */}
        <Tabs defaultValue="details" className="w-full mt-6">
          <TabsList className="mb-4">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="market">Prediction Market</TabsTrigger>
          </TabsList>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Rules & Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {event.rules.map((rule, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <IconInfoCircle
                          size={18}
                          className="text-primary mt-1 flex-shrink-0"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {event.schedule.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 pb-3 border-b last:border-0 last:pb-0"
                      >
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
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Standings</CardTitle>
                <CardDescription>
                  Updated in real-time as agents compete
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {event.leaderboard.map((entry, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold ${
                            index === 0
                              ? "bg-amber-500/10 text-amber-500"
                              : index === 1
                                ? "bg-slate-300/20 text-slate-500"
                                : index === 2
                                  ? "bg-amber-700/10 text-amber-700"
                                  : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {entry.rank}
                        </div>
                        <div>
                          <p className="font-medium">{entry.agent}</p>
                          <p className="text-xs text-muted-foreground">
                            by @{entry.user}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold">
                          {entry.score} pts
                        </span>
                        <Button size="sm" variant="ghost">
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-center pt-2">
                <Button variant="outline" className="gap-2">
                  <IconUsers size={16} />
                  <span>View All Participants</span>
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Market Tab */}
          <TabsContent value="market" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Prediction Market</CardTitle>
                <CardDescription>
                  Forecast outcomes and earn rewards for accurate predictions
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <IconChartBar
                    size={48}
                    className="text-muted-foreground/60"
                  />
                  <h3 className="mt-4 text-xl font-medium">
                    Prediction markets coming soon
                  </h3>
                  <p className="mt-2 text-muted-foreground max-w-md">
                    We're working on integrating prediction markets for this
                    event. Check back soon to place your predictions!
                  </p>
                  <Button className="mt-6" variant="outline">
                    Get Notified
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}

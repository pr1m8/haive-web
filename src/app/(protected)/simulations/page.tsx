import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ScrollArea } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Input } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Badge } from "@haive/ui"
import Link from "next/link";
import {
  IconSearch,
  IconPlus,
  IconDeviceGamepad2,
  IconChess,
  IconChartBar,
  IconUsers,
  IconBuildingBank,
  IconTrophy,
  IconCoin,
  IconArrowRight,
  IconSettings2,
  IconCode,
  IconPlayerPlay,
  IconEye,
  IconLayoutGrid,
  IconChessRook,
  IconChartLine,
  IconRobot,
  IconCpu,
  IconFileText,
  IconExternalLink,
  IconBrandOpenai,
  IconBulb,
  IconClock,
  IconCirclePlus,
  IconFilter,
} from "@tabler/icons-react";
import { getUser } from "@/lib/auth";
import {
  fetchSimulationEngines,
  fetchUserSimulations,
} from "@/utils/supabase/simulations-api";

// Function to get engines by category
const getEnginesByCategory = (engines: any[], category: string) => {
  if (category === "all") return engines;
  return engines.filter((engine) => engine.category === category);
};

// Sort engines by selected criteria
const sortEngines = (engines: any[], sortBy: string) => {
  switch (sortBy) {
    case "popularity":
      return [...engines].sort((a, b) => b.popularityScore - a.popularityScore);
    case "activity":
      return [...engines].sort((a, b) => b.activeInstances - a.activeInstances);
    case "rating":
      return [...engines].sort((a, b) => b.rating - a.rating);
    case "newest":
      return [...engines].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    default:
      return engines;
  }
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
      case "draft":
        return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
      case "failed":
        return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
    }
  };

  return (
    <Badge variant="outline" className={getStatusColor()}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
};

// Get icon for engine based on category or name
const getEngineIcon = (engine: any) => {
  // First try to match by ID
  if (engine.id === "chess-engine")
    return <IconChess className="h-10 w-10 text-blue-500" />;
  if (engine.id === "trading-sim")
    return <IconChartLine className="h-10 w-10 text-green-500" />;
  if (engine.id === "strategy-game")
    return <IconDeviceGamepad2 className="h-10 w-10 text-purple-500" />;
  if (engine.id === "conversation-sim")
    return <IconBrandOpenai className="h-10 w-10 text-teal-500" />;
  if (engine.id === "reasoning-env")
    return <IconBulb className="h-10 w-10 text-amber-500" />;

  // Then try to match by category
  const category = engine.category.toLowerCase();
  if (category.includes("game"))
    return <IconDeviceGamepad2 className="h-10 w-10 text-purple-500" />;
  if (category.includes("finance") || category.includes("trading"))
    return <IconChartLine className="h-10 w-10 text-green-500" />;
  if (category.includes("chess"))
    return <IconChess className="h-10 w-10 text-blue-500" />;
  if (category.includes("nlp") || category.includes("language"))
    return <IconBrandOpenai className="h-10 w-10 text-teal-500" />;
  if (category.includes("multi-agent"))
    return <IconCpu className="h-10 w-10 text-indigo-500" />;
  if (category.includes("document"))
    return <IconFileText className="h-10 w-10 text-orange-500" />;
  if (category.includes("banking"))
    return <IconBuildingBank className="h-10 w-10 text-blue-500" />;

  // Default icon
  return <IconRobot className="h-10 w-10 text-gray-500" />;
};

// Get icon for simulation based on engine
const getSimulationIcon = (simulation: any) => {
  // First try to match by engine ID
  if (simulation.engine_id === "chess-engine")
    return <IconChess className="h-8 w-8 text-blue-500" />;
  if (simulation.engine_id === "trading-sim")
    return <IconChartLine className="h-8 w-8 text-green-500" />;
  if (simulation.engine_id === "strategy-game")
    return <IconDeviceGamepad2 className="h-8 w-8 text-purple-500" />;
  if (simulation.engine_id === "conversation-sim")
    return <IconBrandOpenai className="h-8 w-8 text-teal-500" />;
  if (simulation.engine_id === "reasoning-env")
    return <IconBulb className="h-8 w-8 text-amber-500" />;

  // Default icon
  return <IconRobot className="h-8 w-8 text-gray-500" />;
};

export default async function SimulationsPage() {
  const user = await getUser();
  if (!user) {
    redirect("/login?next=/simulations");
  }

  // Fetch all simulation engines
  const engines = await fetchSimulationEngines();

  // Fetch user's simulations
  const mySimulations = await fetchUserSimulations(user.id);

  // For active simulations, we'd normally fetch from the database
  // For now, we'll use a subset of the mock data
  const activeSimulations = mySimulations
    .filter((sim) => sim.status === "running")
    .slice(0, 5);

  return (
    <div className="flex flex-col space-y-8 pb-10">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-semibold">Simulations</h1>
        <p className="text-muted-foreground">
          Create, manage, and explore AI agent simulations across various
          domains
        </p>
      </div>

      <Tabs defaultValue="engines" className="space-y-6">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="engines">Simulation Engines</TabsTrigger>
            <TabsTrigger value="active">Active Simulations</TabsTrigger>
            <TabsTrigger value="my">My Simulations</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="relative">
              <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search simulations..."
                className="w-[200px] sm:w-[300px] pl-8"
              />
            </div>
            <Button variant="outline" size="icon">
              <IconFilter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="engines" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {engines.map((engine) => (
              <Card key={engine.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border">
                        {getEngineIcon(engine)}
                      </div>
                      <div>
                        <CardTitle>{engine.name}</CardTitle>
                        <CardDescription className="mt-1">
                          By {engine.creator}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant={
                        engine.status === "active" ? "default" : "outline"
                      }
                      className={
                        engine.status === "active"
                          ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                          : "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                      }
                    >
                      {engine.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {engine.short_description || engine.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1">
                    {engine.tags.map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 text-sm gap-y-2">
                    <div className="flex items-center">
                      <IconUsers className="h-4 w-4 mr-1.5 text-muted-foreground" />
                      <span>{engine.active_instances} active</span>
                    </div>
                    <div className="flex items-center">
                      <IconChartBar className="h-4 w-4 mr-1.5 text-muted-foreground" />
                      <span>{engine.total_instances} total</span>
                    </div>
                    <div className="flex items-center">
                      <IconRobot className="h-4 w-4 mr-1.5 text-muted-foreground" />
                      <span>{engine.version}</span>
                    </div>
                    <div className="flex items-center">
                      <IconClock className="h-4 w-4 mr-1.5 text-muted-foreground" />
                      <span>
                        {new Date(engine.updated_at).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link href={`/simulations/${engine.id}`} className="w-full">
                    <Button variant="default" className="w-full">
                      Browse Engine
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="active" className="space-y-6">
          <div className="grid gap-6">
            {activeSimulations.length > 0 ? (
              activeSimulations.map((simulation) => (
                <Card key={simulation.id} className="overflow-hidden">
                  <div className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      <div className="flex items-center p-6 sm:w-[240px] border-b sm:border-b-0 sm:border-r">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border mr-4">
                          {getSimulationIcon(simulation)}
                        </div>
                        <div>
                          <div className="font-medium line-clamp-1">
                            {simulation.engine_name}
                          </div>
                          <StatusBadge status={simulation.status} />
                        </div>
                      </div>
                      <div className="flex-1 p-6">
                        <div className="flex flex-col space-y-4">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="font-semibold text-lg line-clamp-1">
                                {simulation.name}
                              </h3>
                              <div className="text-sm text-muted-foreground">
                                Created by {simulation.creator_name} • Started{" "}
                                {formatDateTime(
                                  simulation.started_at ||
                                    simulation.created_at,
                                )}
                              </div>
                            </div>
                            <div className="text-sm text-right">
                              <div className="text-muted-foreground">
                                Viewers
                              </div>
                              <div className="font-medium">
                                {simulation.total_viewers}
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end space-x-2">
                            <Link
                              href={`/simulations/${simulation.engine_id}/${simulation.id}`}
                            >
                              <Button variant="outline">View Details</Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 border rounded-lg">
                <IconPlayerPlay className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">
                  No active simulations
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  There are no active simulations running at the moment
                </p>
                <Button className="mt-4" asChild>
                  <Link
                    href={`/simulations/${engines[0]?.id || "chess-engine"}/create`}
                  >
                    <IconCirclePlus className="h-4 w-4 mr-2" />
                    Create Simulation
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="my" className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-medium">Your Simulations</h2>
            <Button asChild>
              <Link
                href={`/simulations/${engines[0]?.id || "chess-engine"}/create`}
              >
                <IconCirclePlus className="h-4 w-4 mr-2" />
                New Simulation
              </Link>
            </Button>
          </div>

          <div className="grid gap-6">
            {mySimulations.length > 0 ? (
              mySimulations.map((simulation) => (
                <Card key={simulation.id} className="overflow-hidden">
                  <div className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      <div className="flex items-center p-6 sm:w-[240px] border-b sm:border-b-0 sm:border-r">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border mr-4">
                          {getSimulationIcon(simulation)}
                        </div>
                        <div>
                          <div className="font-medium line-clamp-1">
                            {simulation.engine_name}
                          </div>
                          <StatusBadge status={simulation.status} />
                        </div>
                      </div>
                      <div className="flex-1 p-6">
                        <div className="flex flex-col space-y-4">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="font-semibold text-lg line-clamp-1">
                                {simulation.name}
                              </h3>
                              <div className="text-sm text-muted-foreground">
                                {simulation.status === "draft"
                                  ? `Created ${formatDateTime(simulation.created_at)}`
                                  : `Started ${formatDateTime(simulation.started_at || simulation.created_at)}`}
                              </div>
                            </div>
                            <div className="text-sm text-right">
                              <div className="text-muted-foreground">
                                Visibility
                              </div>
                              <div className="font-medium capitalize">
                                {simulation.visibility}
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end space-x-2">
                            {simulation.status === "draft" ? (
                              <>
                                <Button variant="outline" asChild>
                                  <Link
                                    href={`/simulations/${simulation.engine_id}/edit/${simulation.id}`}
                                  >
                                    Edit Draft
                                  </Link>
                                </Button>
                                <Button asChild>
                                  <Link
                                    href={`/simulations/${simulation.engine_id}/${simulation.id}/launch`}
                                  >
                                    Launch Simulation
                                  </Link>
                                </Button>
                              </>
                            ) : (
                              <>
                                {simulation.status === "completed" && (
                                  <Button variant="outline" asChild>
                                    <Link
                                      href={`/simulations/${simulation.engine_id}/${simulation.id}/results`}
                                    >
                                      View Results
                                    </Link>
                                  </Button>
                                )}
                                <Link
                                  href={`/simulations/${simulation.engine_id}/${simulation.id}`}
                                >
                                  <Button variant="default">
                                    View Details
                                  </Button>
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <IconRobot className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No simulations yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Create your first simulation to start testing and benchmarking
                  agents
                </p>
                <Button className="mt-4" asChild>
                  <Link
                    href={`/simulations/${engines[0]?.id || "chess-engine"}/create`}
                  >
                    <IconCirclePlus className="h-4 w-4 mr-2" />
                    Create Simulation
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

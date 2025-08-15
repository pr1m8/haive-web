import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ScrollArea } from "@haive/ui"
import { Button } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Input } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Switch } from "@haive/ui"
import { Label } from "@haive/ui"
import { Separator } from "@haive/ui"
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
  IconChessRook,
  IconChartLine,
  IconArrowLeft,
  IconInfoCircle,
} from "@tabler/icons-react";
import { fetchSimulationEngine } from "@/utils/supabase/simulations-api";
import { createSimulation } from "@/app/actions/simulations";
import { getUser } from "@/lib/auth";

// Fetch available agents for the form
async function getAvailableAgents(engineId: string) {
  const supabase = await createClient();

  // In a real app, you'd query agents that are compatible with this engine
  // For now, we'll query all agents and do client-side filtering
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error fetching agents:", error);
    return [];
  }

  // Filter agents based on engine (in a real app, this would be done in the query)
  return data.filter((agent) => {
    if (engineId === "chess-engine") {
      return (
        agent.capabilities?.includes("chess") || agent.rating !== undefined
      );
    } else if (engineId === "trading-sim") {
      return (
        agent.capabilities?.includes("trading") || agent.strategy !== undefined
      );
    }
    return true;
  });
}

export default async function CreateSimulationPage({
  params,
}: {
  params: Promise<{ engineId: string }>;
}) {
  const user = await getUser();
  if (!user) {
    redirect("/login?next=/simulations");
  }

  const resolvedParams = await params;

  // Get simulation engine data
  const engine = await fetchSimulationEngine(resolvedParams.engineId);
  if (!engine) {
    redirect("/simulations");
  }

  // Get available agents
  const agents = await getAvailableAgents(resolvedParams.engineId);

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8">
            <Link href={`/simulations/${resolvedParams.engineId}`}>
              <IconArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">
            Create Simulation
          </h1>
        </div>

        {/* Engine Info */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            {resolvedParams.engineId === "chess-engine" ? (
              <IconChessRook size={20} />
            ) : (
              <IconChartLine size={20} />
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{engine?.name}</h2>
            <p className="text-muted-foreground">{engine?.description}</p>
          </div>
        </div>

        <Separator />

        {/* Multi-step Form */}
        <form action={createSimulation}>
          <input type="hidden" name="engineId" value={resolvedParams.engineId} />

          <Tabs defaultValue="config" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="config">Configuration</TabsTrigger>
              <TabsTrigger value="agents">Agents</TabsTrigger>
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
              <TabsTrigger value="review">Review & Deploy</TabsTrigger>
            </TabsList>

            {/* Step 1: Configuration */}
            <TabsContent value="config">
              <Card>
                <CardHeader>
                  <CardTitle>Simulation Configuration</CardTitle>
                  <CardDescription>
                    Configure the simulation environment parameters
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Basic Settings */}
                  <div className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="simulation_name">Simulation Name</Label>
                      <Input
                        id="simulation_name"
                        name="simulation_name"
                        placeholder="Enter a name for this simulation"
                        required
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="simulation_description">
                        Description (Optional)
                      </Label>
                      <Textarea
                        id="simulation_description"
                        name="simulation_description"
                        placeholder="Briefly describe the purpose of this simulation"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="instance_count">
                          Number of Instances
                        </Label>
                        <Input
                          id="instance_count"
                          name="instance_count"
                          type="number"
                          defaultValue="1"
                          min="1"
                          max="100"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="simulation_visibility">
                          Visibility
                        </Label>
                        <select
                          id="simulation_visibility"
                          name="simulation_visibility"
                          className="bg-background rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="private">Private</option>
                          <option value="team">Team</option>
                          <option value="public">Public</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Engine-specific Config */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Engine Parameters</h3>

                    {engine?.config_options?.map(
                      (option: {
                        id: string;
                        name: string;
                        type: string;
                        default: any;
                        required?: boolean;
                        placeholder?: string;
                        min?: number;
                        max?: number;
                        step?: number;
                        options?: Array<{ value: string; label: string }>;
                      }) => {
                        // Render different input types based on the option type
                        if (option.type === "select") {
                          return (
                            <div key={option.id} className="grid gap-2">
                              <Label htmlFor={`config_${option.id}`}>
                                {option.name}
                              </Label>
                              <select
                                id={`config_${option.id}`}
                                name={`config_${option.id}`}
                                className="bg-background rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                defaultValue={option.default}
                                required={option.required}
                              >
                                {option.options?.map(
                                  (opt: { value: string; label: string }) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ),
                                )}
                              </select>
                            </div>
                          );
                        }

                        if (option.type === "switch") {
                          return (
                            <div
                              key={option.id}
                              className="flex items-center justify-between"
                            >
                              <Label htmlFor={`config_${option.id}`}>
                                {option.name}
                              </Label>
                              <Switch
                                id={`config_${option.id}`}
                                name={`config_${option.id}`}
                                defaultChecked={option.default as boolean}
                              />
                            </div>
                          );
                        }

                        if (
                          option.type === "text" ||
                          option.type === "range" ||
                          option.type === "number"
                        ) {
                          return (
                            <div key={option.id} className="grid gap-2">
                              <Label htmlFor={`config_${option.id}`}>
                                {option.name}
                              </Label>
                              <Input
                                id={`config_${option.id}`}
                                name={`config_${option.id}`}
                                type={
                                  option.type === "text" ? "text" : "number"
                                }
                                placeholder={option.placeholder}
                                defaultValue={option.default}
                                min={option.min}
                                max={option.max}
                                step={option.step}
                                required={option.required}
                              />
                            </div>
                          );
                        }

                        return null;
                      },
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" asChild>
                    <Link href={`/simulations/${resolvedParams.engineId}`}>Cancel</Link>
                  </Button>
                  <Button
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="agents"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Continue to Agents
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Step 2: Agents */}
            <TabsContent value="agents">
              <Card>
                <CardHeader>
                  <CardTitle>Agent Configuration</CardTitle>
                  <CardDescription>
                    Configure the agents that will run in this simulation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-muted/50 p-4 rounded-lg flex gap-3">
                    <IconInfoCircle className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium">Agent Requirements</p>
                      <ul className="list-disc pl-5 mt-1 space-y-1">
                        {engine?.agent_requirements?.map(
                          (req: { name: string; description: string }) => (
                            <li key={req.name}>
                              <span className="font-medium">{req.name}:</span>{" "}
                              {req.description}
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-base font-medium">Available Agents</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {agents.length > 0 ? (
                        agents.map((agent) => (
                          <div
                            key={agent.id}
                            className="flex items-start space-x-3 rounded-lg border p-3"
                          >
                            <div className="flex h-5 items-center pt-1">
                              <input
                                type="checkbox"
                                id={`agent_${agent.id}`}
                                name={`agent_${agent.id}`}
                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`agent_${agent.id}`}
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
                                {agent.rating && (
                                  <span className="text-blue-600">
                                    Rating: {agent.rating}
                                  </span>
                                )}
                                {agent.strategy && (
                                  <span className="text-green-600">
                                    Strategy: {agent.strategy}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-2 text-center p-6 border rounded-lg">
                          <p className="text-muted-foreground">
                            No compatible agents found for this engine.
                          </p>
                          <Button variant="outline" className="mt-2" asChild>
                            <Link href="/agents/create">Create Agent</Link>
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="custom_agent">
                        Custom Agent URL (Optional)
                      </Label>
                      <Input
                        id="custom_agent"
                        name="custom_agent"
                        placeholder="https://your-agent-endpoint.com/api"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="agent_params">
                        Agent Parameters (JSON)
                      </Label>
                      <Textarea
                        id="agent_params"
                        name="agent_params"
                        placeholder='{"temperature": 0.7, "max_tokens": 500}'
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="config"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="schedule"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Continue to Schedule
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Step 3: Schedule */}
            <TabsContent value="schedule">
              <Card>
                <CardHeader>
                  <CardTitle>Simulation Schedule</CardTitle>
                  <CardDescription>
                    Configure when and how your simulation will run
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="run_immediately">Run Immediately</Label>
                      <Switch
                        id="run_immediately"
                        name="run_immediately"
                        defaultChecked
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="start_date">Start Date</Label>
                        <Input id="start_date" name="start_date" type="date" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="start_time">Start Time</Label>
                        <Input id="start_time" name="start_time" type="time" />
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="duration">Maximum Duration</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          id="duration"
                          name="duration"
                          type="number"
                          defaultValue="1"
                          min="1"
                        />
                        <select
                          name="duration_unit"
                          className="bg-background rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="minutes">Minutes</option>
                          <option value="hours" selected>
                            Hours
                          </option>
                          <option value="days">Days</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="recurring">Recurring Schedule</Label>
                      <Switch id="recurring" name="recurring" />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="schedule_pattern">
                        Recurrence Pattern
                      </Label>
                      <select
                        id="schedule_pattern"
                        name="schedule_pattern"
                        className="bg-background rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        disabled
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="agents"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="review"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Continue to Review
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Step 4: Review & Deploy */}
            <TabsContent value="review">
              <Card>
                <CardHeader>
                  <CardTitle>Review & Deploy</CardTitle>
                  <CardDescription>
                    Review your simulation settings before deployment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h3 className="font-medium mb-2">Simulation Summary</h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-muted-foreground">Engine:</dt>
                      <dd className="font-medium">{engine?.name}</dd>

                      <dt className="text-muted-foreground">Configuration:</dt>
                      <dd className="font-medium">
                        As configured in previous steps
                      </dd>

                      <dt className="text-muted-foreground">Agents:</dt>
                      <dd className="font-medium">
                        Selected agents from previous step
                      </dd>

                      <dt className="text-muted-foreground">Schedule:</dt>
                      <dd className="font-medium">
                        As configured in previous step
                      </dd>
                    </dl>
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h3 className="font-medium mb-2">Cost Estimate</h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-muted-foreground">Base Cost:</dt>
                      <dd className="font-medium">
                        {engine?.pricing?.base_price} credits
                      </dd>

                      <dt className="text-muted-foreground">Per Hour:</dt>
                      <dd className="font-medium">
                        {engine?.pricing?.per_hour} credits/hour
                      </dd>

                      <dt className="text-muted-foreground">
                        Estimated Total:
                      </dt>
                      <dd className="font-medium text-green-600">
                        {(engine?.pricing?.base_price || 0) +
                          (engine?.pricing?.per_hour || 0)}{" "}
                        credits
                      </dd>

                      <dt className="text-muted-foreground">Your Balance:</dt>
                      <dd className="font-medium">250 credits</dd>
                    </dl>
                  </div>

                  <div className="flex items-center">
                    <div className="flex h-5 items-center">
                      <input
                        type="checkbox"
                        id="confirm_deploy"
                        name="confirm_deploy"
                        required
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary mr-2"
                      />
                    </div>
                    <Label htmlFor="confirm_deploy">
                      I confirm that I want to deploy this simulation
                    </Label>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('[value="schedule"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                  >
                    Back
                  </Button>
                  <Button type="submit">Deploy Simulation</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </form>
      </div>
    </ScrollArea>
  );
}

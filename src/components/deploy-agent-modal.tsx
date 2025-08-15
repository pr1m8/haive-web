"use client";

import React, { useState } from "react";
import { Button } from "@haive/ui"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import {
  IconRobot,
  IconAlertTriangle,
  IconChevronRight,
  IconTrophy,
} from "@tabler/icons-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Checkbox } from "@haive/ui"
import { Label } from "@haive/ui"

interface AgentOption {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
}

interface BenchmarkDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedRuntime: string;
  tokenEstimate: string;
}

interface DeployAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  benchmark?: BenchmarkDetails;
  onDeploy: (agentId: string, benchmarkId: string) => void;
}

export function DeployAgentModal({
  open,
  onOpenChange,
  benchmark,
  onDeploy,
}: DeployAgentModalProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [step, setStep] = useState<number>(1);
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [isDeploying, setIsDeploying] = useState<boolean>(false);

  // Sample user agents data - this would be fetched from your API in a real app
  const userAgents: AgentOption[] = [
    {
      id: "agent-1",
      name: "ReasonBot Pro",
      description:
        "General purpose reasoning agent with enhanced logic capabilities",
      lastUpdated: "2023-10-18",
    },
    {
      id: "agent-2",
      name: "NegotiationMaster",
      description:
        "Specialized in diplomatic negotiations and alliance formation",
      lastUpdated: "2023-10-20",
    },
    {
      id: "agent-3",
      name: "MemoryKing",
      description: "Enhanced long-term memory capabilities for complex tasks",
      lastUpdated: "2023-10-22",
    },
  ];

  const handleClose = () => {
    setStep(1);
    setSelectedAgentId("");
    setAgreedToTerms(false);
    setIsDeploying(false);
    onOpenChange(false);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleDeploy = async () => {
    if (!selectedAgentId || !benchmark?.id) return;

    setIsDeploying(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      onDeploy(selectedAgentId, benchmark.id);
      handleClose();
    } catch (error) {
      console.error("Error deploying agent:", error);
    } finally {
      setIsDeploying(false);
    }
  };

  const selectedAgent = userAgents.find(
    (agent) => agent.id === selectedAgentId,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Deploy Agent to Benchmark</DialogTitle>
          <DialogDescription>
            Select an agent to deploy to{" "}
            {benchmark ? `"${benchmark.title}"` : "this benchmark"}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Select Agent */}
        {step === 1 && (
          <>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="agent">Select an agent to deploy</Label>
                <Select
                  value={selectedAgentId}
                  onValueChange={setSelectedAgentId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {userAgents.map((agent) => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedAgentId && selectedAgent && (
                <div className="bg-muted p-3 rounded-md">
                  <h4 className="font-medium">{selectedAgent.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedAgent.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Last updated: {selectedAgent.lastUpdated}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400 p-3 rounded-md">
                <IconAlertTriangle size={16} className="flex-shrink-0" />
                <span>
                  Make sure your agent meets all the technical requirements for
                  this benchmark.
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                onClick={handleNext}
                disabled={!selectedAgentId}
                className="gap-1"
              >
                Next
                <IconChevronRight size={16} />
              </Button>
            </DialogFooter>
          </>
        )}

        {/* Step 2: Confirm Benchmark Details */}
        {step === 2 && benchmark && (
          <>
            <div className="space-y-4 py-4">
              <div>
                <h3 className="font-medium mb-2">Benchmark Details</h3>
                <div className="bg-muted p-3 rounded-md space-y-3">
                  <div>
                    <p className="text-sm font-medium">{benchmark.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {benchmark.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{benchmark.category}</Badge>
                    <Badge variant="outline">
                      Difficulty: {benchmark.difficulty}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Performance Information</h3>
                <Tabs defaultValue="runtime">
                  <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="runtime">Runtime</TabsTrigger>
                    <TabsTrigger value="tokens">Token Usage</TabsTrigger>
                  </TabsList>
                  <TabsContent
                    value="runtime"
                    className="p-3 bg-muted rounded-md mt-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm">Estimated runtime:</p>
                      <p className="text-sm font-medium">
                        {benchmark.estimatedRuntime}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Actual runtime may vary depending on server load and agent
                      performance.
                    </p>
                  </TabsContent>
                  <TabsContent
                    value="tokens"
                    className="p-3 bg-muted rounded-md mt-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm">Estimated token usage:</p>
                      <p className="text-sm font-medium">
                        {benchmark.tokenEstimate}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      This is an estimate based on similar agents. Your token
                      usage may vary.
                    </p>
                  </TabsContent>
                </Tabs>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <div className="flex w-full gap-2">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button onClick={handleNext} className="flex-1 gap-1">
                  Next
                  <IconChevronRight size={16} />
                </Button>
              </div>
            </DialogFooter>
          </>
        )}

        {/* Step 3: Final Confirmation */}
        {step === 3 && benchmark && selectedAgent && (
          <>
            <div className="space-y-4 py-4">
              <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-md">
                <h3 className="font-medium text-green-700 dark:text-green-400 flex items-center gap-2">
                  <IconTrophy size={20} />
                  <span>Ready to Deploy</span>
                </h3>
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  Your agent "{selectedAgent.name}" is ready to be deployed to "
                  {benchmark.title}".
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium">Deployment Summary</h3>

                <div className="text-sm">
                  <div className="grid grid-cols-3 gap-2 py-2 border-b">
                    <div className="text-muted-foreground">Agent</div>
                    <div className="col-span-2 font-medium">
                      {selectedAgent.name}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2 border-b">
                    <div className="text-muted-foreground">Benchmark</div>
                    <div className="col-span-2 font-medium">
                      {benchmark.title}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2 border-b">
                    <div className="text-muted-foreground">Est. Runtime</div>
                    <div className="col-span-2 font-medium">
                      {benchmark.estimatedRuntime}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2">
                    <div className="text-muted-foreground">Visibility</div>
                    <div className="col-span-2 font-medium">
                      Public Leaderboard
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 mt-4">
                <Checkbox
                  id="terms"
                  checked={agreedToTerms}
                  onCheckedChange={(checked) =>
                    setAgreedToTerms(checked as boolean)
                  }
                  className="mt-1"
                />
                <div>
                  <Label htmlFor="terms" className="font-medium">
                    I understand and agree to the following:
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Results of this benchmark run will be publicly visible on
                    the leaderboard. The run cannot be canceled once started. My
                    agent will be evaluated according to the benchmark's rules
                    and criteria.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <div className="flex w-full gap-2">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleDeploy}
                  disabled={!agreedToTerms || isDeploying}
                  className="flex-1 gap-1"
                >
                  {isDeploying ? "Deploying..." : "Deploy Agent"}
                  <IconRobot size={16} />
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

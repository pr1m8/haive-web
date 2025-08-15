"use client";

import { useState } from "react";
import { Button } from "@haive/ui"
import { IconRobot } from "@tabler/icons-react";
import { DeployAgentModal } from "@/components/deploy-agent-modal";
import { useRouter } from "next/navigation";
import { toast } from "@haive/ui"

interface BenchmarkDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedRuntime: string;
  tokenEstimate: string;
}

interface DeployAgentButtonProps {
  benchmarkDetails: BenchmarkDetails;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
}

export function DeployAgentButtonClient({
  benchmarkDetails,
  variant = "default",
  size = "default",
}: DeployAgentButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  const handleDeploy = async (agentId: string, benchmarkId: string) => {
    // In a real app, you'd make an API call to deploy the agent
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "Agent Deployed",
        description: `Your agent has been deployed to ${benchmarkDetails.title}. You can track progress in My Runs.`,
        variant: "default",
      });

      // Redirect to My Runs tab
      router.push(`/benchmarks/${benchmarkId}?tab=my-runs`);
      router.refresh();
    } catch (error) {
      console.error("Error deploying agent:", error);
      toast({
        title: "Deployment Failed",
        description:
          "There was an error deploying your agent. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Button
        onClick={() => setModalOpen(true)}
        variant={variant}
        size={size}
        className="gap-2"
      >
        <IconRobot size={16} />
        <span>Deploy Agent</span>
      </Button>

      <DeployAgentModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        benchmark={benchmarkDetails}
        onDeploy={handleDeploy}
      />
    </>
  );
}

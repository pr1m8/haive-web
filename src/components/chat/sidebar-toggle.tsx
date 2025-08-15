import type { ComponentProps } from "react";

import { type SidebarTrigger, useSidebar } from "@haive/ui"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@haive/ui"

import { SidebarLeftIcon } from "@/components/chat/icons";
import { Button } from "@haive/ui"
import { toggleSidebar } from "@haive/ui"

export function SidebarToggle({
  className,
}: ComponentProps<typeof SidebarTrigger>) {
  const { toggleSidebar } = useSidebar();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            data-testid="sidebar-toggle-button"
            onClick={toggleSidebar}
            variant="outline"
            className="md:px-2 md:h-fit"
          >
            <SidebarLeftIcon size={16} />
          </Button>
        </TooltipTrigger>
        <TooltipContent align="start">Toggle Sidebar</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

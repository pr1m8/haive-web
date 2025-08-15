import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@haive/ui"
import { Code, Eye, MessageSquare, ListFilter } from "lucide-react";
import { ModelWithDetails } from "./types";
import { getProviderIcon, formatCost } from "./utils";

export const createColumns = (
  uniqueProviderNames: string[],
  selectedProviders: string[],
  handleProviderSelectionChange: (
    providerName: string,
    isSelected: boolean,
  ) => void,
): ColumnDef<ModelWithDetails>[] => [
  {
    accessorKey: "model_id",
    header: "Model ID",
    cell: ({ row }) => {
      const modelId = row.getValue("model_id") as string;
      const displayId =
        modelId.length > 25 ? `${modelId.substring(0, 25)}...` : modelId;
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="font-mono text-xs text-gray-400 cursor-default">
                {displayId}
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-800 text-gray-300 border-gray-700">
              <p>{modelId}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    },
  },
  {
    accessorKey: "display_name",
    header: "Name",
    cell: ({ row }) => (
      <div className="font-semibold text-white">
        {row.getValue("display_name")}
      </div>
    ),
  },
  {
    accessorKey: "mode",
    header: "Type",
    cell: ({ row }) => {
      const mode = row.getValue("mode") as string;
      let bgColor = "bg-gray-700/50",
        textColor = "text-gray-300";
      if (mode === "chat") {
        bgColor = "bg-blue-900/60";
        textColor = "text-blue-300";
      } else if (mode === "image_generation") {
        bgColor = "bg-purple-900/60";
        textColor = "text-purple-300";
      } else if (mode === "embedding") {
        bgColor = "bg-amber-900/60";
        textColor = "text-amber-300";
      } else if (mode === "completion") {
        bgColor = "bg-green-900/60";
        textColor = "text-green-300";
      }
      return (
        <Badge
          variant="outline"
          className={`capitalize ${bgColor} ${textColor} border-gray-700/80 px-2 py-0.5 text-xs`}
        >
          {mode?.replace(/_/g, " ") || "unknown"}
        </Badge>
      );
    },
  },
  {
    accessorFn: (row) => row.providers?.display_name || row.providers?.name,
    id: "provider",
    // Custom Header with Filter Dropdown
    header: ({ column }) => {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 -ml-3 px-2 py-1 flex items-center text-xs font-medium text-gray-300 uppercase tracking-wider hover:bg-gray-700/80"
            >
              Provider
              <ListFilter
                className={`ml-2 h-3.5 w-3.5 ${selectedProviders.length > 0 ? "text-blue-400" : "text-gray-500"}`}
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="bg-gray-800 border-gray-700 text-white w-60 max-h-80 overflow-y-auto"
          >
            {uniqueProviderNames.map((name) => (
              <DropdownMenuCheckboxItem
                key={name}
                checked={selectedProviders.includes(name)}
                onCheckedChange={(checked) =>
                  handleProviderSelectionChange(name, !!checked)
                }
                className="flex items-center cursor-pointer hover:bg-gray-700"
              >
                {getProviderIcon(name)}
                <span className="ml-1">{name}</span>
              </DropdownMenuCheckboxItem>
            ))}
            {uniqueProviderNames.length === 0 && (
              <div className="px-2 py-1.5 text-sm text-gray-400">
                No providers loaded
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    cell: ({ row }) => {
      const providerName = row.original.providers?.name;
      const displayName =
        row.original.providers?.display_name || providerName || "Unknown";
      const icon = getProviderIcon(providerName);
      return (
        <div className="flex items-center text-gray-300">
          {icon}
          <span>{displayName}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "max_tokens",
    header: "Context",
    cell: ({ row }) => {
      const max_tokens = row.getValue("max_tokens") as number | null;
      if (max_tokens === null || max_tokens === undefined)
        return <span className="text-gray-500">N/A</span>;
      let contextClass = "text-gray-300";
      if (max_tokens >= 128000) contextClass = "text-green-400 font-medium";
      else if (max_tokens >= 32000) contextClass = "text-blue-400";
      else if (max_tokens >= 16000) contextClass = "text-yellow-400";
      const displayValue =
        max_tokens >= 1000 ? `${(max_tokens / 1000).toFixed(0)}K` : max_tokens;
      return <div className={contextClass}>{displayValue}</div>;
    },
  },
  {
    id: "pricing",
    header: "Pricing (Input/Output)",
    cell: ({ row }) => {
      const inputCost = row.original.input_cost_per_token;
      const outputCost = row.original.output_cost_per_token;
      if (
        (inputCost === null || inputCost === undefined) &&
        (outputCost === null || outputCost === undefined)
      ) {
        return <div className="text-xs text-gray-500">N/A</div>;
      }
      return (
        <div className="text-xs text-gray-400 whitespace-nowrap">
          In:{" "}
          <span className="text-gray-300 font-mono">
            {formatCost(inputCost)}
          </span>
          <br />
          Out:{" "}
          <span className="text-gray-300 font-mono">
            {formatCost(outputCost)}
          </span>
        </div>
      );
    },
  },
  {
    id: "features",
    header: "Features",
    cell: ({ row }) => {
      const caps = row.original.capabilities;
      const features: React.ReactNode[] = [];
      if (caps?.supports_function_calling) {
        features.push(
          <Tooltip key="fn-call">
            <TooltipTrigger>
              <Badge
                variant="outline"
                className="p-1 h-5 w-5 flex items-center justify-center bg-gray-800 border-gray-700"
              >
                <Code className="h-3 w-3 text-blue-400" />
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-800 text-gray-300 border-gray-700">
              Function Calling
            </TooltipContent>
          </Tooltip>,
        );
      }
      if (caps?.supports_vision) {
        features.push(
          <Tooltip key="vision">
            <TooltipTrigger>
              <Badge
                variant="outline"
                className="p-1 h-5 w-5 flex items-center justify-center bg-gray-800 border-gray-700"
              >
                <Eye className="h-3 w-3 text-purple-400" />
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-800 text-gray-300 border-gray-700">
              Vision
            </TooltipContent>
          </Tooltip>,
        );
      }
      if (caps?.supports_system_messages) {
        features.push(
          <Tooltip key="sys-msg">
            <TooltipTrigger>
              <Badge
                variant="outline"
                className="p-1 h-5 w-5 flex items-center justify-center bg-gray-800 border-gray-700"
              >
                <MessageSquare className="h-3 w-3 text-green-400" />
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-800 text-gray-300 border-gray-700">
              System Messages
            </TooltipContent>
          </Tooltip>,
        );
      }
      if (features.length === 0)
        return <span className="text-gray-500 text-xs">--</span>;
      return (
        <div className="flex gap-1.5">
          <TooltipProvider>{features}</TooltipProvider>
        </div>
      );
    },
  },
];

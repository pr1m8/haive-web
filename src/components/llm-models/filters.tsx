import React from "react";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@haive/ui"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@haive/ui"
import {
  Filter,
  Search,
  Settings2,
  SlidersHorizontal,
  XIcon,
} from "lucide-react";
import { DEFAULT_PROVIDERS, DEFAULT_MODEL_MODE } from "./utils";

interface FiltersProps {
  selectedProviders: string[];
  modelMode: string | null;
  searchQuery: string;
  capabilities: {
    hasFunctionCalling: boolean | null;
    hasVision: boolean | null;
    hasSystemMessages: boolean | null;
  };
  uniqueModes: string[];
  handleModelModeChange: (newMode: string | null) => void;
  handleCapabilityChange: (
    capability: "hasFunctionCalling" | "hasVision" | "hasSystemMessages",
    value: boolean | null,
  ) => void;
  handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  clearAllFilters: () => void;
}

export function TableFilters({
  selectedProviders,
  modelMode,
  searchQuery,
  capabilities,
  uniqueModes,
  handleModelModeChange,
  handleCapabilityChange,
  handleSearch,
  clearAllFilters,
}: FiltersProps) {
  // Determine if filters are at default values for disabling reset button
  const isDefaultFilters =
    selectedProviders.length === DEFAULT_PROVIDERS.length &&
    selectedProviders.every((p) => DEFAULT_PROVIDERS.includes(p)) &&
    modelMode === DEFAULT_MODEL_MODE &&
    !searchQuery &&
    capabilities.hasFunctionCalling === null &&
    capabilities.hasVision === null &&
    capabilities.hasSystemMessages === null;

  return (
    <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
      {/* Left side: Search */}
      <div className="relative sm:w-64 w-full">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search models..."
          className="pl-8 bg-gray-900/70 border-gray-700 text-white placeholder:text-gray-500 h-9 rounded-md focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
          value={searchQuery}
          onChange={handleSearch}
        />
      </div>

      {/* Right side: Filter Dropdowns & Buttons */}
      <div className="flex gap-2 flex-wrap justify-end">
        {/* Type Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="h-9 bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800"
            >
              <Filter className="h-4 w-4 mr-2" />
              Type:{" "}
              <span className="ml-1 capitalize font-medium">
                {modelMode || "All"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-gray-800 border-gray-700 text-white"
          >
            <DropdownMenuCheckboxItem
              key="all-types"
              checked={!modelMode}
              onCheckedChange={(checked) => {
                if (checked) handleModelModeChange(null);
              }}
              className="cursor-pointer hover:bg-gray-700"
            >
              {" "}
              All Types{" "}
            </DropdownMenuCheckboxItem>
            {uniqueModes.map((mode) => (
              <DropdownMenuCheckboxItem
                key={mode}
                checked={modelMode === mode}
                onCheckedChange={(checked) => {
                  if (checked) handleModelModeChange(mode);
                }}
                className="cursor-pointer hover:bg-gray-700"
              >
                {mode
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (l) => l.toUpperCase())}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Capabilities Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="h-9 bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800"
            >
              <Settings2 className="h-4 w-4 mr-2" /> Capabilities
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-gray-800 border-gray-700 text-white"
          >
            <DropdownMenuCheckboxItem
              checked={capabilities.hasFunctionCalling === true}
              onCheckedChange={(value) =>
                handleCapabilityChange(
                  "hasFunctionCalling",
                  value ? true : null,
                )
              }
              className="cursor-pointer hover:bg-gray-700"
            >
              {" "}
              Function Calling{" "}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={capabilities.hasVision === true}
              onCheckedChange={(value) =>
                handleCapabilityChange("hasVision", value ? true : null)
              }
              className="cursor-pointer hover:bg-gray-700"
            >
              {" "}
              Vision{" "}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={capabilities.hasSystemMessages === true}
              onCheckedChange={(value) =>
                handleCapabilityChange("hasSystemMessages", value ? true : null)
              }
              className="cursor-pointer hover:bg-gray-700"
            >
              {" "}
              System Messages{" "}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Filters Button */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="h-9 px-2 text-gray-400 hover:text-white hover:bg-gray-800/80 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDefaultFilters}
              >
                <XIcon className="h-4 w-4" />
                <span className="sr-only">Clear Filters</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-800 text-gray-300 border-gray-700">
              <p>Reset Filters</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}

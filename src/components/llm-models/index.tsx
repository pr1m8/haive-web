"use client";

import React, { useState, useEffect, useMemo } from "react";
import { fetchLLMProviders } from "@/app/actions/llm-table-actions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@haive/ui"
import { Skeleton } from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { SlidersHorizontal } from "lucide-react";
import { ModelWithDetails, LLMProvider } from "./types";
import { DEFAULT_PROVIDERS, DEFAULT_MODEL_MODE, fetchLLMData } from "./utils";
import { createColumns } from "./columns";
import { TableFilters } from "./filters";
import { ModelsTable } from "./table";
import { TablePagination } from "./pagination";
import { PromptInterface } from "./prompt-interface";

export function LLMModelsTable() {
  // --- State for Data ---
  const [models, setModels] = useState<ModelWithDetails[]>([]);
  const [providers, setProviders] = useState<LLMProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalModels, setTotalModels] = useState<number>(0);

  // --- State for Filters ---
  const [selectedProviders, setSelectedProviders] =
    useState<string[]>(DEFAULT_PROVIDERS);
  const [modelMode, setModelMode] = useState<string | null>(DEFAULT_MODEL_MODE);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [modelIdQuery, setModelIdQuery] = useState<string | null>(null);
  const [capabilities, setCapabilities] = useState({
    hasFunctionCalling: null as boolean | null,
    hasVision: null as boolean | null,
    hasSystemMessages: null as boolean | null,
  });

  // --- State for TanStack Table ---
  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >({});

  // --- State for Pagination ---
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // --- State for selected model ---
  const [selectedModel, setSelectedModel] = useState<ModelWithDetails | null>(
    null,
  );

  // --- Derived State / Memos ---
  const pageCount = useMemo(
    () => Math.ceil(totalModels / pageSize),
    [totalModels, pageSize],
  );
  const uniqueProviderNames = useMemo(() => {
    return Array.from(new Set(providers.map((p) => p.name))).sort();
  }, [providers]);
  const uniqueModes = useMemo(() => {
    return ["chat", "image_generation", "embedding", "completion"];
  }, []);

  // --- Event Handlers ---
  const handleProviderSelectionChange = (
    providerName: string,
    isSelected: boolean,
  ) => {
    setSelectedProviders((prev) => {
      const newSelection = isSelected
        ? [...prev, providerName]
        : prev.filter((p) => p !== providerName);
      setPageIndex(0);
      return newSelection;
    });
    setModelIdQuery(null);
  };

  const handleModelModeChange = (newMode: string | null) => {
    setModelMode(newMode);
    setPageIndex(0);
    setModelIdQuery(null);
  };

  const handleCapabilityChange = (
    capability: "hasFunctionCalling" | "hasVision" | "hasSystemMessages",
    value: boolean | null,
  ) => {
    setCapabilities((prev) => {
      const newState = { ...prev, [capability]: value };
      setPageIndex(0);
      return newState;
    });
    setModelIdQuery(null);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPageIndex(0);
    setModelIdQuery(null);
  };

  const handlePageChange = (newPageIndex: number) => {
    setPageIndex(newPageIndex);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPageIndex(0);
  };

  const clearAllFilters = () => {
    setSelectedProviders(DEFAULT_PROVIDERS);
    setModelMode(DEFAULT_MODEL_MODE);
    setSearchQuery("");
    setModelIdQuery(null);
    setCapabilities({
      hasFunctionCalling: null,
      hasVision: null,
      hasSystemMessages: null,
    });
    setPageIndex(0);
  };

  const handleRowSelect = (model: ModelWithDetails) => {
    setSelectedModel(model);
  };

  // --- Data Fetching Effect ---
  useEffect(() => {
    if (providers.length === 0) {
      fetchLLMProviders()
        .then(({ providers: data, error: providerError }) => {
          if (providerError)
            setError(`Failed to load providers: ${providerError}`);
          else setProviders(data || []);
        })
        .catch((err) => setError(`Failed to load providers: ${err.message}`));
    }

    const filters = {
      page: pageIndex + 1,
      pageSize,
      selectedProviders,
      searchQuery,
      modelMode,
      modelIdQuery,
      capabilities,
    };

    const setData = { setLoading, setModels, setTotalModels, setError };
    fetchLLMData(filters, setData);
  }, [
    selectedProviders,
    searchQuery,
    modelMode,
    modelIdQuery,
    capabilities,
    pageIndex,
    pageSize,
  ]);

  // Create columns with the provider filter handler
  const columns = useMemo(
    () =>
      createColumns(
        uniqueProviderNames,
        selectedProviders,
        handleProviderSelectionChange,
      ),
    [uniqueProviderNames, selectedProviders],
  );

  // --- Loading & Error States ---
  if (loading && models.length === 0) {
    return (
      <Card className="bg-[#0f1729] text-white border-0 shadow-md">
        <CardHeader className="pb-2 border-b border-gray-800">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-4 w-1/2 mt-1" />
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
              <Skeleton className="h-9 sm:w-64 w-full" />
              <div className="flex gap-2 flex-wrap">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-32" />
                <Skeleton className="h-9 w-20" />
              </div>
            </div>
            <div className="rounded-md border border-gray-700 overflow-hidden">
              <div className="h-10 bg-gray-800 border-b border-gray-700 flex items-center px-4">
                {[150, 200, 80, 120, 80, 100, 80].map((w, i) => (
                  <Skeleton
                    key={i}
                    className={`h-4 mr-4`}
                    style={{ width: `${w}px` }}
                  />
                ))}
              </div>
              {[...Array(pageSize)].map((_, i) => (
                <div
                  key={i}
                  className={`h-12 border-b border-gray-800 flex items-center px-4 ${i % 2 === 0 ? "bg-gray-900/50" : "bg-[#121a30]/50"}`}
                >
                  {[150, 200, 80, 120, 80, 100, 80].map((w, j) => (
                    <Skeleton
                      key={j}
                      className="h-4 mr-4"
                      style={{ width: `${w * 0.8}px` }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t border-gray-800 pt-4 px-4">
          <Skeleton className="h-5 w-40" />
          <div className="flex items-center space-x-2">
            <Skeleton className="h-8 w-[70px]" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </CardFooter>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-[#0f1729] text-white border-0 shadow-md">
        <CardHeader className="pb-2 border-b border-gray-800">
          <CardTitle className="text-xl font-semibold">LLM Models</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="text-destructive bg-red-900/30 border border-red-700 p-3 rounded-md">
            Error loading models: {error}
          </div>
          <Button onClick={clearAllFilters} className="mt-4">
            Try Resetting Filters
          </Button>
        </CardContent>
      </Card>
    );
  }

  // --- Render Component ---
  return (
    <div className="space-y-6">
      <Card className="bg-[#0f1729] text-white border-0 shadow-md">
        <CardHeader className="pb-3 border-b border-gray-800">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl font-semibold">
                LLM Models
              </CardTitle>
              <CardDescription className="text-gray-400">
                Browse and filter available language models.
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-9 ml-auto bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" /> Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-gray-800 border-gray-700 text-white"
              >
                {columns.map((column: any) => {
                  // Get a safe string key for the column
                  const columnKey =
                    typeof column.id === "string"
                      ? column.id
                      : String(column.id || "column");

                  return (
                    <DropdownMenuCheckboxItem
                      key={columnKey}
                      className="capitalize cursor-pointer hover:bg-gray-700"
                      checked={columnVisibility[columnKey] !== false}
                      onCheckedChange={(value) =>
                        setColumnVisibility((prev) => ({
                          ...prev,
                          [columnKey]: value,
                        }))
                      }
                    >
                      {typeof column.header === "string"
                        ? column.header
                        : columnKey}
                    </DropdownMenuCheckboxItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {/* Filters */}
            <TableFilters
              selectedProviders={selectedProviders}
              modelMode={modelMode}
              searchQuery={searchQuery}
              capabilities={capabilities}
              uniqueModes={uniqueModes}
              handleModelModeChange={handleModelModeChange}
              handleCapabilityChange={handleCapabilityChange}
              handleSearch={handleSearch}
              clearAllFilters={clearAllFilters}
            />

            {/* Table */}
            <ModelsTable
              columns={columns}
              data={models}
              loading={loading}
              pageCount={pageCount}
              pageIndex={pageIndex}
              pageSize={pageSize}
              onRowClick={handleRowSelect}
              selectedModelId={selectedModel?.id}
            />
          </div>
        </CardContent>
        <CardFooter>
          <TablePagination
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageCount={pageCount}
            totalItems={totalModels}
            handlePageChange={handlePageChange}
            handlePageSizeChange={handlePageSizeChange}
          />
        </CardFooter>
      </Card>

      {/* Prompt Interface */}
      {selectedModel && (
        <PromptInterface
          model={selectedModel}
          onClose={() => setSelectedModel(null)}
        />
      )}
    </div>
  );
}

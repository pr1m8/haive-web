"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { ModelsTable } from "@/components/llm-models/table";
import { TableFilters } from "@/components/llm-models/filters";
import { TablePagination } from "@/components/llm-models/pagination";
import { PromptInterface } from "@/components/llm-models/prompt-interface";
import { ModelWithDetails, LLMProvider } from "@/components/llm-models/types";
import {
  DEFAULT_PROVIDERS,
  DEFAULT_MODEL_MODE,
  fetchLLMData,
} from "@/components/llm-models/utils";
import { createColumns } from "@/components/llm-models/columns";
import { fetchLLMProviders } from "@/app/actions/llm-table-actions";
import { RowSelectionState } from "@tanstack/react-table";
import { ArrowRightCircle, CheckSquare } from "lucide-react";

export default function PlaygroundPage() {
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
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // --- State for Pagination ---
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // --- State for selected model ---
  const [selectedModel, setSelectedModel] = useState<ModelWithDetails | null>(
    null,
  );

  // --- Derived State / Memos ---
  const pageCount = Math.ceil(totalModels / pageSize);
  const uniqueProviderNames = Array.from(
    new Set(providers.map((p) => p.name)),
  ).sort();
  const uniqueModes = ["chat", "image_generation", "embedding", "completion"];

  // Get selected model from row selection
  const selectedCheckboxModel = useMemo(() => {
    const keys = Object.keys(rowSelection);
    if (keys.length === 0) return null;

    // Get the first (and only) selected model
    const index = parseInt(keys[0]);
    return models[index] || null;
  }, [rowSelection, models]);

  // If a model is selected via checkbox, sync it with the selectedModel state
  useEffect(() => {
    if (
      selectedCheckboxModel &&
      (!selectedModel || selectedCheckboxModel.id !== selectedModel.id)
    ) {
      setSelectedModel(selectedCheckboxModel);
    }
  }, [selectedCheckboxModel, selectedModel]);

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

  const handleTestSelected = () => {
    // No need for this handler anymore since we can only select one model at a time
    // and it's automatically synced to selectedModel
    // Keeping the handler for the button to work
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
    providers.length,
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

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Model Playground</h1>
        <p className="text-gray-500 mt-1">
          Browse, filter, and test available LLM models
        </p>
      </div>

      <div className="space-y-6">
        {/* LLM Models Table Card */}
        <Card className="bg-[#0f1729] text-white border-0 shadow-md">
          <CardHeader className="pb-3 border-b border-gray-800">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
              <div>
                <CardTitle className="text-xl font-semibold">
                  LLM Models
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Browse and filter available language models.
                  {selectedModel ? (
                    <span className="text-blue-400 ml-2">
                      Selected:{" "}
                      {selectedModel.display_name || selectedModel.model_id}
                    </span>
                  ) : (
                    <span className="text-yellow-400 ml-2">
                      Select a model to test
                    </span>
                  )}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-indigo-900/50 text-indigo-300 border-indigo-700 hover:bg-indigo-800"
                  disabled={Object.keys(rowSelection).length === 0}
                  onClick={handleTestSelected}
                >
                  <ArrowRightCircle className="h-4 w-4 mr-2" />
                  Test Selected
                </Button>
              </div>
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
                onRowClick={setSelectedModel}
                selectedModelId={selectedModel?.id}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
              />
            </div>
          </CardContent>
          <TablePagination
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageCount={pageCount}
            totalItems={totalModels}
            handlePageChange={handlePageChange}
            handlePageSizeChange={handlePageSizeChange}
          />
        </Card>

        {/* Prompt Interface */}
        {selectedModel ? (
          <PromptInterface
            model={selectedModel}
            onClose={() => setSelectedModel(null)}
          />
        ) : (
          <Card className="bg-[#0f1729] text-white border-0 shadow-md">
            <CardHeader className="pb-2 border-b border-gray-800">
              <CardTitle className="text-lg font-semibold">
                Model Prompt Interface
              </CardTitle>
              <CardDescription className="text-yellow-400 mt-1">
                Select a model from the table above to test with a prompt
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 min-h-[200px] flex items-center justify-center">
              <div className="text-gray-400 text-center">
                <p>
                  👆 Click on any model row or use checkboxes to select and test
                  a model
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

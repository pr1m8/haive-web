"use client";

import { useState, useEffect } from "react";
import { Button } from "@haive/ui"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@haive/ui"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@haive/ui"
import { RefreshCw, PlayIcon, ServerIcon, BrainCircuitIcon, MessageSquare, Database, Compass } from "lucide-react";
import { Input } from "@haive/ui"
import { Label } from "@haive/ui"

// OpenAPI schema type definitions
type OpenAPISchema = {
  paths: {
    [path: string]: {
      [method: string]: {
        summary?: string;
        description?: string;
        operationId?: string;
        parameters?: any[];
        requestBody?: {
          content?: {
            "application/json"?: {
              schema?: any;
            };
          };
        };
        responses?: any;
        tags?: string[];
      };
    };
  };
  tags?: { name: string; description?: string }[];
};

type ApiEndpointsProps = {
  baseUrl: string;
  onSelectEndpoint: (path: string, methodName: string, endpointData: any) => void;
  activeCategory?: string;
};

// Endpoint categories with icons and matchers
export const API_CATEGORIES = [
  {
    id: "llm",
    name: "LLM APIs",
    icon: <BrainCircuitIcon className="h-4 w-4 mr-2" />,
    matcher: (path: string) => path.includes('/llm') || path.includes('/ai/')
  },
  {
    id: "conversation",
    name: "Conversation APIs",
    icon: <MessageSquare className="h-4 w-4 mr-2" />,
    matcher: (path: string) => path.includes('/conversation') || path.includes('/messages') || path.includes('/thread')
  },
  {
    id: "agent",
    name: "Agent APIs",
    icon: <Compass className="h-4 w-4 mr-2" />,
    matcher: (path: string) => path.includes('/agent')
  },
  {
    id: "data",
    name: "Data APIs",
    icon: <Database className="h-4 w-4 mr-2" />,
    matcher: (path: string) => path.includes('/data')
  },
  {
    id: "other",
    name: "Other APIs",
    icon: <ServerIcon className="h-4 w-4 mr-2" />,
    matcher: (path: string) => true // Catch all
  }
];

export function ApiEndpoints({ baseUrl, onSelectEndpoint, activeCategory = "llm" }: ApiEndpointsProps) {
  const [apiSchema, setApiSchema] = useState<OpenAPISchema | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchApiSchema();
  }, [baseUrl]);

  const fetchApiSchema = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await fetch(`${baseUrl}/openapi.json`);
      if (!response.ok) {
        throw new Error(`Failed to fetch API schema: ${response.status} ${response.statusText}`);
      }
      
      const schema = await response.json();
      setApiSchema(schema);
    } catch (error: any) {
      console.error("Error fetching API schema:", error);
      setError(error.message || "Failed to fetch API schema");
    } finally {
      setLoading(false);
    }
  };

  // Filter endpoints by active category and search term
  const getFilteredEndpoints = () => {
    if (!apiSchema?.paths) return [];
    
    // Find the current category matcher
    const categoryMatcher = API_CATEGORIES.find(cat => cat.id === activeCategory)?.matcher || (() => true);
    
    // Sort paths for consistent display
    const sortedPaths = Object.entries(apiSchema.paths).sort((a, b) => a[0].localeCompare(b[0]));
    
    // Filter paths by category and search term
    return sortedPaths.filter(([path]) => {
      // Filter by category matcher
      const matchesCategory = categoryMatcher(path);
      
      // Filter by search term
      const matchesSearch = !search || path.toLowerCase().includes(search.toLowerCase());
      
      return matchesCategory && matchesSearch;
    }).map(([path, methods]) => ({ path, methods: methods as Record<string, any> }));
  };

  const filteredEndpoints = getFilteredEndpoints();
  const hasEndpoints = filteredEndpoints.length > 0;

  return (
    <Card className="bg-gray-800 border-gray-700 shadow-md h-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-md flex items-center gap-2 text-gray-100">
            <span className="text-blue-400">
              {API_CATEGORIES.find(cat => cat.id === activeCategory)?.icon || <ServerIcon className="h-4 w-4" />}
            </span>
            Endpoints
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchApiSchema} 
            disabled={loading} 
            className="h-7 px-2 bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-200"
          >
            {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          </Button>
        </div>
        {error && (
          <CardDescription className="text-red-400 text-xs mt-1">{error}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="mb-3">
          <Input
            placeholder="Search endpoints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-700 border-gray-600 text-gray-200 placeholder:text-gray-500 h-8 text-sm"
          />
        </div>
        
        {loading ? (
          <div className="py-6 text-center text-gray-400 flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-blue-400"></div>
            <span className="text-sm">Loading...</span>
          </div>
        ) : apiSchema ? (
          hasEndpoints ? (
            <div className="space-y-1 max-h-[500px] overflow-y-auto pr-2">
              <Accordion type="single" collapsible className="space-y-1">
                {filteredEndpoints.map(({ path, methods }) => (
                  <AccordionItem key={path} value={path} className="border-gray-700 rounded-md bg-gray-800">
                    <AccordionTrigger className="text-sm px-3 hover:no-underline text-gray-300 py-2">
                      <span className="text-left font-mono text-xs">{path}</span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-2">
                      <div className="pl-3 space-y-1">
                        {Object.entries(methods).map(([methodName, endpointData]) => (
                          <div key={`${path}-${methodName}`} className="flex items-center gap-2">
                            <span className={`text-xs font-mono uppercase px-2 py-1 rounded text-white ${
                              methodName === 'get' ? 'bg-blue-600' :
                              methodName === 'post' ? 'bg-green-600' :
                              methodName === 'put' ? 'bg-yellow-600' :
                              methodName === 'delete' ? 'bg-red-600' :
                              'bg-gray-600'
                            }`}>
                              {methodName}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-xs w-full justify-start font-normal px-2 text-gray-300 hover:text-gray-100 hover:bg-gray-700"
                              onClick={() => onSelectEndpoint(path, methodName, endpointData as any)}
                            >
                              {endpointData.summary || 'No description'}
                              <PlayIcon className="w-3 h-3 ml-auto text-blue-400" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ) : (
            <div className="py-4 text-center text-gray-400 text-sm">
              No endpoints match your search
            </div>
          )
        ) : (
          <div className="py-4 text-center text-gray-400 text-sm">
            Click refresh to load API schema
          </div>
        )}
      </CardContent>
    </Card>
  );
} 
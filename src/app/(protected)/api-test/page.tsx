"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { TokenDisplay } from "./components/token-display";
import { UserInfo } from "./components/user-info";
import { ApiEndpoints } from "./components/api-endpoints";
import { RequestForm } from "./components/request-form";
import { ResponseViewer } from "./components/response-viewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Card, CardContent, CardHeader, CardTitle } from "@haive/ui"
import { BrainCircuitIcon, MessageSquare, ServerIcon, Compass, Database, User, Key } from "lucide-react";

// Define API category types for tabs
type ApiCategoryType = 'llm' | 'conversation' | 'agent' | 'data' | 'other';

export default function ApiTestPage() {
  const [method, setMethod] = useState("GET");
  const [endpoint, setEndpoint] = useState("");
  const [requestBody, setRequestBody] = useState("");
  const [response, setResponse] = useState("");
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [baseUrl, setBaseUrl] = useState("http://192.168.2.13:8000");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState("");
  const [requestDetails, setRequestDetails] = useState("");
  const [requestError, setRequestError] = useState("");
  const [activeTab, setActiveTab] = useState<ApiCategoryType>('llm');
  const [activeTopTab, setActiveTopTab] = useState("test");

  const handleSelectEndpoint = (path: string, methodName: string, endpointData: any) => {
    setMethod(methodName.toUpperCase());
    setEndpoint(path);
    
    // Determine which tab should be active based on the selected endpoint
    if (path.includes('/llm') || path.includes('/ai/')) {
      setActiveTab('llm');
    } else if (path.includes('/conversation') || path.includes('/messages') || path.includes('/thread')) {
      setActiveTab('conversation');
    } else if (path.includes('/agent')) {
      setActiveTab('agent');
    } else if (path.includes('/data')) {
      setActiveTab('data');
    } else {
      setActiveTab('other');
    }
    
    // Check if there's a request body schema and set example JSON
    if (endpointData.requestBody?.content?.["application/json"]?.schema) {
      const schema = endpointData.requestBody.content["application/json"].schema;
      let exampleJson = "{}";
      
      // Generate a basic template from schema if possible
      if (schema.type === "object" && schema.properties) {
        const template: any = {};
        Object.keys(schema.properties).forEach(prop => {
          const propSchema = schema.properties[prop];
          if (propSchema.type === "string") {
            template[prop] = "";
          } else if (propSchema.type === "number" || propSchema.type === "integer") {
            template[prop] = 0;
          } else if (propSchema.type === "boolean") {
            template[prop] = false;
          } else if (propSchema.type === "array") {
            template[prop] = [];
          } else if (propSchema.type === "object") {
            template[prop] = {};
          }
        });
        exampleJson = JSON.stringify(template, null, 2);
      }
      
      setRequestBody(exampleJson);
    } else {
      setRequestBody("");
    }
  };

  const handleSendRequest = async (method: string, endpoint: string, body: string) => {
    // Get the token first
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      setToken(data.session.access_token);
    } else {
      setRequestError("No authentication token available. Please log in.");
      return;
    }

    // Ensure we have a token before proceeding
    if (!data.session?.access_token) {
      setRequestError("No authentication token available. Please log in.");
      setLoading(false);
      return;
    }

    const authToken = data.session.access_token;
    setToken(authToken); // Update state with the token

    setLoading(true);
    setResponse("");
    setStatus("");
    setRequestDetails("");
    setRequestError("");
    setResponseHeaders({});

    try {
      // Handle URL construction differently for LLM endpoints
      let url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
      let modifiedBody = body;
      
      // Special handling for LLM API with query parameter
      if (endpoint.includes('/api/llm/generate') && method === "POST") {
        let parsedBody;
        try {
          parsedBody = JSON.parse(body);
          
          // Extract user_prompt for the query parameter
          if (parsedBody.user_prompt) {
            // Add query parameter
            url = `${url}?query=${encodeURIComponent(parsedBody.user_prompt)}`;
            
            // Remove user_prompt and messages from body
            const { user_prompt, messages, ...cleanBody } = parsedBody;
            modifiedBody = JSON.stringify(cleanBody);
          }
        } catch (e) {
          console.error("Failed to parse JSON for query extraction", e);
        }
      }
      
      const reqHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${authToken}`
      };

      // Parse the body for display only
      let parsedBody = null;
      
      if (method !== "GET" && modifiedBody.trim()) {
        try {
          // Parse the modified body for display
          parsedBody = JSON.parse(modifiedBody);
        } catch (e) {
          setStatus("Invalid JSON");
          setRequestError("The request body contains invalid JSON");
          setLoading(false);
          return;
        }
      }

      // Create fetch options - using the modified body
      const options: RequestInit = {
        method,
        headers: reqHeaders,
        body: method !== "GET" && modifiedBody.trim() ? modifiedBody : undefined
      };

      // Create a clean object for display in the UI
      const requestInfo = {
        url,
        method,
        headers: reqHeaders,
        body: parsedBody  // Use the parsed object for display
      };
      
      // Update request details with the clean object
      setRequestDetails(JSON.stringify(requestInfo, null, 2));

      // Send the request
      const res = await fetch(url, options);
      
      // Capture status and headers
      const statusText = `${res.status} ${res.statusText}`;
      setStatus(statusText);
      
      // Extract and format response headers
      const respHeaders: Record<string, string> = {};
      res.headers.forEach((value, key) => {
        respHeaders[key] = value;
      });
      setResponseHeaders(respHeaders);

      // Try to parse as JSON first
      try {
        const data = await res.json();
        setResponse(JSON.stringify(data, null, 2));
      } catch {
        // If not JSON, get as text
        const text = await res.text();
        setResponse(text);
      }
    } catch (error: any) {
      console.error("Request error:", error);
      setStatus("Error");
      setRequestError(error.message || "An error occurred");
      setResponse(error.stack || error.toString());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-100 flex items-center">
          <span className="bg-blue-900/30 text-blue-400 p-2 rounded-md mr-3">
            <ServerIcon className="h-6 w-6" />
          </span>
          API Testing Tool
        </h1>
      </div>
      
      {/* Main tabs for navigating between test and auth sections */}
      <Tabs value={activeTopTab} onValueChange={setActiveTopTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="test" className="flex items-center gap-2">
            <ServerIcon className="h-4 w-4" /> API Testing
          </TabsTrigger>
          <TabsTrigger value="auth" className="flex items-center gap-2">
            <Key className="h-4 w-4" /> Authentication Info
          </TabsTrigger>
        </TabsList>
        
        {/* Authentication section */}
        <TabsContent value="auth" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TokenDisplay />
            <UserInfo />
          </div>
        </TabsContent>
        
        {/* API testing section */}
        <TabsContent value="test" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
            {/* Left panel: API endpoints navigation */}
            <div className="space-y-6">
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader className="pb-2">
                  <CardTitle className="text-md text-gray-100">API Explorer</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ApiCategoryType)} className="w-full">
                    <TabsList className="grid w-full grid-cols-5 mb-4">
                      <TabsTrigger value="llm" className="text-xs py-1 flex items-center justify-center">
                        <BrainCircuitIcon className="h-3 w-3 mr-1" /> LLM
                      </TabsTrigger>
                      <TabsTrigger value="conversation" className="text-xs py-1 flex items-center justify-center">
                        <MessageSquare className="h-3 w-3 mr-1" /> Chat
                      </TabsTrigger>
                      <TabsTrigger value="agent" className="text-xs py-1 flex items-center justify-center">
                        <Compass className="h-3 w-3 mr-1" /> Agent
                      </TabsTrigger>
                      <TabsTrigger value="data" className="text-xs py-1 flex items-center justify-center">
                        <Database className="h-3 w-3 mr-1" /> Data
                      </TabsTrigger>
                      <TabsTrigger value="other" className="text-xs py-1 flex items-center justify-center">
                        <ServerIcon className="h-3 w-3 mr-1" /> Other
                      </TabsTrigger>
                    </TabsList>
                    
                    <ApiEndpoints 
                      baseUrl={baseUrl} 
                      onSelectEndpoint={handleSelectEndpoint} 
                      activeCategory={activeTab}
                    />
                  </Tabs>
                </CardContent>
              </Card>
            </div>
            
            {/* Right panel: Request form and response viewer */}
            <div className="space-y-6">
              <RequestForm 
                baseUrl={baseUrl}
                onBaseUrlChange={setBaseUrl}
                onSendRequest={handleSendRequest}
                initialMethod={method}
                initialEndpoint={endpoint}
                initialBody={requestBody}
                loading={loading}
              />

              <ResponseViewer 
                response={response}
                requestDetails={requestDetails}
                responseHeaders={responseHeaders}
                status={status}
                requestError={requestError}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
} 
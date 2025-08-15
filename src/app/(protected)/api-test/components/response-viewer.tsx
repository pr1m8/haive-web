"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Alert, AlertDescription } from "@haive/ui"
import { Button } from "@haive/ui"
import { AlertCircle, CopyIcon, CheckCircle, UserIcon, BrainCircuitIcon } from "lucide-react";
import { useState, useEffect } from "react";

type ResponseViewerProps = {
  response: string;
  requestDetails: string;
  responseHeaders: Record<string, string>;
  status: string;
  requestError: string;
};

export function ResponseViewer({
  response,
  requestDetails,
  responseHeaders,
  status,
  requestError,
}: ResponseViewerProps) {
  const [copied, setCopied] = useState(false);
  const [formattedResponse, setFormattedResponse] = useState(response);
  const [isLLMResponse, setIsLLMResponse] = useState(false);
  const [llmResponseText, setLLMResponseText] = useState("");
  const [llmProvider, setLLMProvider] = useState("");
  const [llmModel, setLLMModel] = useState("");
  const [userQuery, setUserQuery] = useState("");

  // Process the response when it changes
  useEffect(() => {
    try {
      if (response && response.trim()) {
        // Try to parse and reformat the JSON
        const parsedJson = JSON.parse(response);
        setFormattedResponse(JSON.stringify(parsedJson, null, 2));
        
        // Check if this is an LLM response
        if (parsedJson.response !== undefined) {
          setIsLLMResponse(true);
          setLLMResponseText(parsedJson.response);
          setLLMProvider(parsedJson.provider || "");
          setLLMModel(parsedJson.model || "");
          
          // Try to extract user query from request
          try {
            const requestObj = JSON.parse(requestDetails);
            if (requestObj.url && requestObj.url.includes('?query=')) {
              const queryParam = new URLSearchParams(requestObj.url.split('?')[1]);
              setUserQuery(decodeURIComponent(queryParam.get('query') || ""));
            } else if (requestObj.body && requestObj.body.user_prompt) {
              setUserQuery(requestObj.body.user_prompt);
            }
          } catch (e) {
            console.error("Failed to extract user query", e);
          }
        } else {
          setIsLLMResponse(false);
        }
      } else {
        setFormattedResponse(response);
        setIsLLMResponse(false);
      }
    } catch (e) {
      // If it's not valid JSON, show as is
      setFormattedResponse(response);
      setIsLLMResponse(false);
    }
  }, [response, requestDetails]);

  const copyResponse = () => {
    navigator.clipboard.writeText(formattedResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render the chat-like LLM response UI
  const renderLLMChat = () => {
    if (!isLLMResponse) return null;
    
    return (
      <div className="mt-6 border rounded-md bg-card">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold flex items-center text-primary">
            <BrainCircuitIcon className="h-5 w-5 mr-2" />
            LLM Response
          </h3>
          {(llmModel || llmProvider) && (
            <div className="flex gap-2">
              {llmModel && <Badge variant="outline">{llmModel}</Badge>}
              {llmProvider && <Badge variant="outline">{llmProvider}</Badge>}
            </div>
          )}
        </div>
        
        <div className="p-4 space-y-4">
          {userQuery && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-1 text-sm">You</div>
                <div className="bg-muted rounded-lg p-3 text-sm">
                  {userQuery}
                </div>
              </div>
            </div>
          )}
          
          <div className="flex gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <BrainCircuitIcon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="font-medium mb-1 text-sm">AI Assistant</div>
              <div className="bg-primary/5 rounded-lg p-3 text-sm whitespace-pre-wrap">
                {llmResponseText}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Tabs defaultValue="response">
      <TabsList>
        <TabsTrigger value="response">Response</TabsTrigger>
        <TabsTrigger value="debug">Request Details</TabsTrigger>
        <TabsTrigger value="headers">Response Headers</TabsTrigger>
      </TabsList>
      
      <TabsContent value="response">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Response</CardTitle>
              <div className="flex items-center gap-2">
                {status && (
                  <Badge variant={status.startsWith("2") ? "default" : "destructive"}>
                    {status}
                  </Badge>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="ml-2"
                  onClick={copyResponse}
                >
                  {copied ? 
                    <><CheckCircle className="h-4 w-4 mr-1" /> Copied</> : 
                    <><CopyIcon className="h-4 w-4 mr-1" /> Copy</>
                  }
                </Button>
              </div>
            </div>
            
            {requestError && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{requestError}</AlertDescription>
              </Alert>
            )}
          </CardHeader>
          <CardContent>
            {response ? (
              <>
                <div className="bg-muted rounded-md p-4 font-mono overflow-auto max-h-[250px] text-sm whitespace-pre">
                  {formattedResponse}
                </div>
                
                {/* Render LLM chat-like interface if it's an LLM response */}
                {isLLMResponse && renderLLMChat()}
              </>
            ) : (
              <div className="text-muted-foreground text-center py-4">
                Response will appear here
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
      
      <TabsContent value="debug">
        <Card>
          <CardHeader>
            <CardTitle>Request Details</CardTitle>
            <CardDescription>Complete details of your API request</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[500px] overflow-y-auto">
              <Textarea
                readOnly
                value={requestDetails}
                className="font-mono min-h-[250px] resize-none"
                placeholder="Make a request to see details"
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
      
      <TabsContent value="headers">
        <Card>
          <CardHeader>
            <CardTitle>Response Headers</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(responseHeaders).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(responseHeaders).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-[1fr_2fr] gap-2">
                    <div className="font-mono text-sm font-medium">{key}:</div>
                    <div className="font-mono text-sm text-muted-foreground">{value}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground text-center py-4">
                No headers available. Make a request to see header details.
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
} 
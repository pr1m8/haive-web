import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { getModelWithDetails } from "@/lib/models/queries";
import { Button } from "@haive/ui"
import { Badge } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import {
  ArrowLeft,
  Code,
  Eye,
  MessageSquare,
  CheckCircle,
  XCircle,
} from "lucide-react";

async function ModelDetailContent({ id }: { id: string }) {
  const model = await getModelWithDetails(id);

  if (!model) {
    notFound();
  }

  const { provider, capabilities, pricing } = model;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {model.display_name}
            </h1>
            {model.is_active && (
              <Badge
                variant="outline"
                className="bg-green-50 text-green-700 border-green-200"
              >
                Active
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1">
            {provider?.display_name} · {model.model_id}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline">Test Model</Button>
          <Button>Use in Project</Button>
        </div>
      </div>

      {/* Model overview */}
      <Card>
        <CardHeader>
          <CardTitle>Model Overview</CardTitle>
          <CardDescription>Basic information about this model</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Description
              </h3>
              <p className="mt-1">{model.description}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Context Window
              </h3>
              <p className="mt-1">{model.max_tokens.toLocaleString()} tokens</p>
              <div className="mt-2 text-xs text-muted-foreground">
                <div>
                  Input: {model.max_input_tokens.toLocaleString()} tokens
                </div>
                <div>
                  Output: {model.max_output_tokens.toLocaleString()} tokens
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Mode
              </h3>
              <p className="mt-1 capitalize">{model.mode}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for different aspects */}
      <Tabs defaultValue="capabilities">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="capabilities">Capabilities</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="provider">Provider</TabsTrigger>
        </TabsList>

        <TabsContent value="capabilities" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Model Capabilities</CardTitle>
              <CardDescription>
                Features and capabilities supported by this model
              </CardDescription>
            </CardHeader>
            <CardContent>
              {capabilities ? (
                <div className="space-y-6">
                  {/* Core capabilities */}
                  <div>
                    <h3 className="font-medium mb-2">Core Capabilities</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-2">
                        {capabilities.supports_function_calling ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <span>Function Calling</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {capabilities.supports_vision ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <span>Vision</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {capabilities.supports_system_message ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <span>System Messages</span>
                      </div>
                    </div>
                  </div>

                  {/* Domain expertise */}
                  <div>
                    <h3 className="font-medium mb-2">Domain Expertise</h3>
                    <div className="flex flex-wrap gap-2">
                      {capabilities.domain_expertise.map((domain) => (
                        <Badge
                          key={domain}
                          variant="secondary"
                          className="capitalize"
                        >
                          {domain}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Capability matrix */}
                  <div>
                    <h3 className="font-medium mb-2">Capability Matrix</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(capabilities.capability_matrix).map(
                        ([key, value]) => (
                          <div key={key} className="flex items-center gap-2">
                            {value ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500" />
                            )}
                            <span className="capitalize">
                              {key.replace(/_/g, " ")}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground">
                  No capability information available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Information</CardTitle>
              <CardDescription>
                Token-based pricing for this model
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pricing ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Input Cost
                      </h3>
                      <p className="text-2xl font-bold mt-1">
                        ${(pricing.input_cost_per_token * 1000).toFixed(2)}
                        <span className="text-sm font-normal text-muted-foreground">
                          {" "}
                          / 1K tokens
                        </span>
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Output Cost
                      </h3>
                      <p className="text-2xl font-bold mt-1">
                        ${(pricing.output_cost_per_token * 1000).toFixed(2)}
                        <span className="text-sm font-normal text-muted-foreground">
                          {" "}
                          / 1K tokens
                        </span>
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Currency
                      </h3>
                      <p className="mt-1">{pricing.currency}</p>
                    </div>
                  </div>

                  <div className="rounded-md bg-muted p-4">
                    <h3 className="font-medium mb-2">
                      Cost Calculation Example
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      For a typical 1,000 token input and 500 token output:
                    </p>
                    <div className="mt-2 space-y-1">
                      <div className="text-sm">
                        Input: 1,000 × $
                        {pricing.input_cost_per_token.toFixed(6)} = $
                        {(pricing.input_cost_per_token * 1000).toFixed(3)}
                      </div>
                      <div className="text-sm">
                        Output: 500 × $
                        {pricing.output_cost_per_token.toFixed(6)} = $
                        {(pricing.output_cost_per_token * 500).toFixed(3)}
                      </div>
                      <div className="font-medium mt-1">
                        Total: $
                        {(
                          pricing.input_cost_per_token * 1000 +
                          pricing.output_cost_per_token * 500
                        ).toFixed(3)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground">
                  No pricing information available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="provider" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Provider Information</CardTitle>
              <CardDescription>
                Details about the model provider
              </CardDescription>
            </CardHeader>
            <CardContent>
              {provider ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Provider Name
                      </h3>
                      <p className="text-xl font-bold mt-1">
                        {provider.display_name}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {provider.name}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        Description
                      </h3>
                      <p className="mt-1">{provider.description}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground">
                  No provider information available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="pt-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/models">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Models
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default async function ModelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  return (
    <div className="container mx-auto py-10">
      <Suspense
        fallback={
          <div className="h-24 rounded-md border animate-pulse bg-muted" />
        }
      >
        <ModelDetailContent id={id} />
      </Suspense>
    </div>
  );
}

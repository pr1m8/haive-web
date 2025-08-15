import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { ScrollArea } from "@haive/ui"
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { LLMModelsTable } from "@/components/llm-models-table";
import {
  IconBrain,
  IconDragDrop,
  IconDatabase,
  IconTool,
  IconPlus,
  IconDeviceFloppy,
  IconDeviceDesktop,
  IconEye,
} from "@tabler/icons-react";

export default async function AgentComposerPage() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getUser();

  if (!session) {
    redirect("/login");
  }

  // Sample module components
  const moduleCategories = [
    {
      name: "Memory",
      icon: <IconDatabase className="h-5 w-5" />,
      modules: [
        "Conversation Buffer",
        "LangChain Memory",
        "Milvus Vector Store",
        "ChromaDB",
        "PostgreSQL",
      ],
    },
    {
      name: "Reasoning",
      icon: <IconBrain className="h-5 w-5" />,
      modules: [
        "ReAct Planner",
        "Reflexion",
        "Multi-Step Planner",
        "Symbolic Reasoner",
        "Math Specialist",
      ],
    },
    {
      name: "Tools",
      icon: <IconTool className="h-5 w-5" />,
      modules: [
        "Web Search",
        "Code Executor",
        "Calculator",
        "API Connector",
        "Database Query",
      ],
    },
  ];

  return (
    <ScrollArea className="h-screen">
      <div className="p-8 space-y-8">
        {/* Composer Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              Agent Composer
            </h1>
            <p className="text-muted-foreground mt-2">
              Build your custom agent architecture with drag-and-drop modules
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2">
              <IconEye size={16} />
              <span>Preview</span>
            </Button>
            <Button className="gap-2">
              <IconDeviceFloppy size={16} />
              <span>Save Agent</span>
            </Button>
          </div>
        </div>

        {/* Agent Name */}
        <div className="flex items-center gap-4">
          <Input
            placeholder="Untitled Agent"
            className="max-w-xs font-medium text-lg py-6"
          />
        </div>

        {/* Composer Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Module Library Sidebar */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Module Library</CardTitle>
              <CardDescription>Drag modules to the composer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs defaultValue="memory">
                <TabsList className="w-full">
                  {moduleCategories.map((category) => (
                    <TabsTrigger
                      key={category.name}
                      value={category.name.toLowerCase()}
                      className="gap-1.5"
                    >
                      {category.icon}
                      <span>{category.name}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {moduleCategories.map((category) => (
                  <TabsContent
                    key={category.name}
                    value={category.name.toLowerCase()}
                    className="space-y-3 pt-2"
                  >
                    {category.modules.map((module, index) => (
                      <Card
                        key={index}
                        className="border border-dashed hover:border-solid hover:bg-accent/5 cursor-grab transition-colors"
                      >
                        <CardContent className="flex justify-between items-center p-3">
                          <div className="flex items-center gap-2">
                            {category.icon}
                            <span className="text-sm font-medium">
                              {module}
                            </span>
                          </div>
                          <IconPlus
                            size={16}
                            className="text-muted-foreground"
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>

          {/* Canvas Area */}
          <Card className="lg:col-span-3 min-h-[600px]">
            <CardHeader>
              <CardTitle>Composer Canvas</CardTitle>
              <CardDescription>
                Drag and connect modules to build your agent
              </CardDescription>
            </CardHeader>
            <CardContent className="min-h-[500px] flex flex-col items-center justify-center border-2 border-dashed rounded-lg">
              <div className="flex flex-col items-center gap-4 p-8 text-center">
                <IconDragDrop size={48} className="text-muted-foreground/60" />
                <h3 className="text-xl font-medium">Drag modules here</h3>
                <p className="text-muted-foreground max-w-md">
                  Start building your agent by dragging modules from the library
                  on the left. Connect them to create a custom architecture.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" size="sm">
                Clear Canvas
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Export JSON
                </Button>
                <Button size="sm">Test Agent</Button>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Agent Properties */}
        <Card>
          <CardHeader>
            <CardTitle>Agent Properties</CardTitle>
            <CardDescription>Configure your agent's settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm font-medium mb-2">Base LLM</h3>
                <div className="flex items-center gap-2">
                  <select className="w-full p-2 rounded-md border">
                    <option>GPT-4o</option>
                    <option>Claude 3 Opus</option>
                    <option>Claude 3 Sonnet</option>
                    <option>Llama 3 70B</option>
                  </select>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-2">Visibility</h3>
                <div className="flex items-center gap-2">
                  <select className="w-full p-2 rounded-md border">
                    <option>Private</option>
                    <option>Public</option>
                    <option>Team Only</option>
                  </select>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-2">
                  Runtime Environment
                </h3>
                <div className="flex items-center gap-2">
                  <select className="w-full p-2 rounded-md border">
                    <option>Staidium Cloud</option>
                    <option>Local Deployment</option>
                    <option>Custom Server</option>
                  </select>
                </div>
              </div>
            </div>

            <Tabs defaultValue="select" className="mt-4">
              <TabsList>
                <TabsTrigger value="select">Quick Select</TabsTrigger>
                <TabsTrigger value="browse">Browse Models</TabsTrigger>
              </TabsList>
              <TabsContent value="select">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <Card className="cursor-pointer hover:border-primary transition-colors">
                    <CardContent className="p-4 text-center">
                      <h4 className="font-medium">GPT-4o</h4>
                      <p className="text-xs text-muted-foreground">OpenAI</p>
                    </CardContent>
                  </Card>
                  <Card className="cursor-pointer hover:border-primary transition-colors">
                    <CardContent className="p-4 text-center">
                      <h4 className="font-medium">Claude 3 Opus</h4>
                      <p className="text-xs text-muted-foreground">Anthropic</p>
                    </CardContent>
                  </Card>
                  <Card className="cursor-pointer hover:border-primary transition-colors">
                    <CardContent className="p-4 text-center">
                      <h4 className="font-medium">Gemini 1.5 Pro</h4>
                      <p className="text-xs text-muted-foreground">Google</p>
                    </CardContent>
                  </Card>
                  <Card className="cursor-pointer hover:border-primary transition-colors">
                    <CardContent className="p-4 text-center">
                      <h4 className="font-medium">Mistral Large</h4>
                      <p className="text-xs text-muted-foreground">Mistral</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              <TabsContent value="browse">
                <div className="mt-4">
                  <LLMModelsTable />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}

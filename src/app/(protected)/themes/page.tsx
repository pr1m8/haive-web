import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ScrollArea } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Input } from "@haive/ui"
import { ThemeSelector } from "@haive/ui/theme";
import {
  IconPalette,
  IconBrush,
  IconColorSwatch,
  IconCircleCheck,
  IconAlertCircle,
  IconInfoCircle,
} from "@tabler/icons-react";

export default async function ThemesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <ScrollArea className="h-screen">
      <div className="container mx-auto py-8 space-y-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Theme Showcase</h1>
              <p className="text-muted-foreground">
                Test and preview all available theme packs and styles
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground">Current theme:</p>
              <ThemeSelector />
            </div>
          </div>
          <Separator />
        </div>

        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <IconPalette size={24} className="text-primary" />
              <span>Theme Pack Gallery</span>
            </h2>
            <p className="text-muted-foreground">
              Use the theme selector in the top right to switch between
              different theme packs and see how they affect components below.
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Primary Colors</CardTitle>
                  <CardDescription>
                    Colors used for primary UI elements
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded-full bg-primary"></div>
                      <span>Primary</span>
                    </div>
                    <div className="h-10 rounded bg-primary text-primary-foreground flex items-center justify-center">
                      Primary Background
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button>Primary Button</Button>
                    <Button variant="outline">Outline</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Secondary Colors</CardTitle>
                  <CardDescription>
                    Colors used for secondary UI elements
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded-full bg-secondary"></div>
                      <span>Secondary</span>
                    </div>
                    <div className="h-10 rounded bg-secondary text-secondary-foreground flex items-center justify-center">
                      Secondary Background
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="ghost">Ghost</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Accent & Muted</CardTitle>
                  <CardDescription>
                    Colors used for accents and muted elements
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded-full bg-accent"></div>
                      <span>Accent</span>
                    </div>
                    <div className="h-10 rounded bg-accent text-accent-foreground flex items-center justify-center">
                      Accent Background
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded-full bg-muted"></div>
                      <span>Muted</span>
                    </div>
                    <div className="h-10 rounded bg-muted text-muted-foreground flex items-center justify-center">
                      Muted Background
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <IconBrush size={24} className="text-primary" />
              <span>UI Components</span>
            </h2>

            <Tabs defaultValue="buttons" className="w-full">
              <TabsList>
                <TabsTrigger value="buttons">Buttons</TabsTrigger>
                <TabsTrigger value="cards">Cards</TabsTrigger>
                <TabsTrigger value="inputs">Inputs</TabsTrigger>
                <TabsTrigger value="feedback">Feedback</TabsTrigger>
              </TabsList>

              <TabsContent value="buttons" className="py-4">
                <div className="grid gap-8 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Button Variants</CardTitle>
                      <CardDescription>
                        Different button styles with the current theme
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Button>Default</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="link">Link</Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="destructive">Destructive</Button>
                        <Button disabled>Disabled</Button>
                        <Button size="sm">Small</Button>
                        <Button size="lg">Large</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Button With Icons</CardTitle>
                      <CardDescription>
                        Buttons with various icon placements
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Button>
                          <IconColorSwatch className="mr-2 h-4 w-4" />
                          <span>Left Icon</span>
                        </Button>
                        <Button>
                          <span>Right Icon</span>
                          <IconColorSwatch className="ml-2 h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon">
                          <IconColorSwatch className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="secondary">
                          <IconColorSwatch className="mr-2 h-4 w-4" />
                          <span>Secondary</span>
                        </Button>
                        <Button variant="ghost">
                          <IconColorSwatch className="mr-2 h-4 w-4" />
                          <span>Ghost</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="cards" className="py-4">
                <div className="grid gap-8 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Card Example</CardTitle>
                      <CardDescription>
                        This is a standard card with header, content and footer
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p>
                        Cards are used to group related content, providing
                        distinct sections of information.
                      </p>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <Button variant="ghost">Cancel</Button>
                      <Button>Save</Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader className="bg-muted/50 border-b">
                      <CardTitle>Styled Card</CardTitle>
                      <CardDescription>
                        Card with custom styling for sections
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Status:</span>
                        <Badge variant="outline" className="bg-primary/10">
                          Active
                        </Badge>
                      </div>
                      <Separator className="my-4" />
                      <p className="text-sm">
                        Cards can include any content and UI components.
                      </p>
                    </CardContent>
                    <CardFooter className="bg-muted/50 border-t flex justify-end">
                      <Button>Action</Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="inputs" className="py-4">
                <div className="grid gap-8 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Text Inputs</CardTitle>
                      <CardDescription>
                        Different text input variations
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Default Input
                        </label>
                        <Input placeholder="Type something..." />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Disabled Input
                        </label>
                        <Input disabled placeholder="Disabled input" />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          With Icon
                        </label>
                        <div className="relative">
                          <IconColorSwatch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Search..." className="pl-9" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Input States</CardTitle>
                      <CardDescription>
                        Inputs in different states
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Default
                        </label>
                        <Input placeholder="Default state" />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          Focus (click to see)
                        </label>
                        <Input placeholder="Click me to focus" />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 flex items-center">
                          <span>Error State</span>
                          <IconAlertCircle className="ml-1 h-4 w-4 text-destructive" />
                        </label>
                        <Input
                          placeholder="Error state"
                          className="border-destructive focus-visible:ring-destructive"
                        />
                        <p className="text-xs text-destructive mt-1">
                          This field has an error
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="feedback" className="py-4">
                <div className="grid gap-8 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Status Indicators</CardTitle>
                      <CardDescription>
                        UI elements that provide feedback
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge>Default</Badge>
                        <Badge variant="secondary">Secondary</Badge>
                        <Badge variant="outline">Outline</Badge>
                        <Badge variant="destructive">Destructive</Badge>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center p-2 rounded bg-primary/10 text-primary gap-2">
                          <IconInfoCircle className="h-4 w-4" />
                          <span className="text-sm">Primary message</span>
                        </div>
                        <div className="flex items-center p-2 rounded bg-green-500/10 text-green-500 gap-2">
                          <IconCircleCheck className="h-4 w-4" />
                          <span className="text-sm">Success message</span>
                        </div>
                        <div className="flex items-center p-2 rounded bg-destructive/10 text-destructive gap-2">
                          <IconAlertCircle className="h-4 w-4" />
                          <span className="text-sm">Error message</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Interactive Elements</CardTitle>
                      <CardDescription>
                        Elements that respond to user actions
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium block">
                          Tabs Example
                        </label>
                        <Tabs defaultValue="tab1" className="w-full">
                          <TabsList className="w-full">
                            <TabsTrigger value="tab1" className="flex-1">
                              Tab 1
                            </TabsTrigger>
                            <TabsTrigger value="tab2" className="flex-1">
                              Tab 2
                            </TabsTrigger>
                            <TabsTrigger value="tab3" className="flex-1">
                              Tab 3
                            </TabsTrigger>
                          </TabsList>
                          <TabsContent value="tab1" className="p-2 text-sm">
                            First tab content
                          </TabsContent>
                          <TabsContent value="tab2" className="p-2 text-sm">
                            Second tab content
                          </TabsContent>
                          <TabsContent value="tab3" className="p-2 text-sm">
                            Third tab content
                          </TabsContent>
                        </Tabs>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium block">
                          Hover Effects
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant="outline"
                            className="transition-all hover:bg-primary hover:text-primary-foreground"
                          >
                            Hover Me
                          </Button>
                          <Button
                            variant="ghost"
                            className="transition-all hover:bg-primary/20"
                          >
                            Ghost Hover
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </div>
    </ScrollArea>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { DEFAULT_MODEL_NAME, models } from "@/lib/ai/models";
import { VisibilityType } from "@/lib/chat/db/types";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import {
  MessageSquare,
  PlusCircle,
  Globe,
  Lock,
  Users,
  Trash2,
} from "lucide-react";
import { formatTimestamp } from "@/lib/chat/utils";

type ChatThread = {
  id: string;
  title: string;
  model_id: string;
  visibility: VisibilityType;
  created_at: string;
  updated_at: string;
  last_message_at: string;
};

export default function ChatPage() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchThreads() {
      try {
        console.log("Starting fetchThreads");
        const supabase = createClient();
        
        console.log("Querying chats.threads");
        const { data, error } = await (supabase as any)
          .schema("chat2s")
          .from("threads")
          .select("*")
          .order("last_message_at", { ascending: false });

        console.log("Query complete", { success: !error, errorCode: error?.code, errorMessage: error?.message });
        
        if (error) {
          console.error("Error fetching chat threads:", error);
          console.error("Error details:", JSON.stringify(error, null, 2));
          
          // Fallback to public view as a temporary workaround
          console.log("Trying fallback to public view");
          const fallbackResult = await supabase
            .from("chat_threads") // This is the public view defined in your schema
            .select("*")
            .order("last_message_at", { ascending: false });
          
          console.log("Fallback query complete", { 
            success: !fallbackResult.error, 
            errorCode: fallbackResult.error?.code, 
            errorMessage: fallbackResult.error?.message 
          });
          
          if (!fallbackResult.error) {
            console.log("Using fallback results");
            setThreads(fallbackResult.data || []);
          }
        } else {
          console.log("Setting threads from chats.threads query");
          setThreads(data || []);
        }
      } catch (err) {
        console.error("Exception in fetchThreads:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchThreads();
  }, []);

  const createNewThread = async () => {
    setLoading(true);
    const supabase = createClient();

    // Get user data
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      console.error("No authenticated user found");
      setLoading(false);
      return;
    }

    // Create new thread
    const { data, error } = await supabase
      .from("chat_threads")
      .insert({
        user_id: userData.user.id,
        title: "New Chat",
        model_id: DEFAULT_MODEL_NAME,
        visibility: "private",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating new thread:", error);
      setLoading(false);
    } else if (data) {
      // Navigate to new thread
      router.push(`/chat/${data.id}`);
    }
  };

  const deleteThread = async (threadId: string) => {
    const confirmed = confirm("Are you sure you want to delete this chat?");
    if (!confirmed) return;

    const supabase = createClient();
    const { error } = await supabase
      .from("chat_threads")
      .delete()
      .eq("id", threadId);

    if (error) {
      console.error("Error deleting thread:", error);
    } else {
      // Remove from local state
      setThreads(threads.filter((thread) => thread.id !== threadId));
    }
  };

  const getVisibilityIcon = (visibility: VisibilityType) => {
    switch (visibility) {
      case "public":
        return <Globe className="h-4 w-4 text-green-500" />;
      case "team":
        return <Users className="h-4 w-4 text-blue-500" />;
      case "private":
      default:
        return <Lock className="h-4 w-4 text-amber-500" />;
    }
  };

  const getModelLabel = (modelId: string) => {
    const model = models.find((m) => m.id === modelId);
    return model ? model.label : modelId;
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Your Chats</h1>
        <Button onClick={createNewThread} disabled={loading}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Chat
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="bg-muted/30 h-20"></CardHeader>
              <CardContent className="h-20"></CardContent>
              <CardFooter className="bg-muted/30 h-12"></CardFooter>
            </Card>
          ))}
        </div>
      ) : threads.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No chats yet</h2>
          <p className="text-muted-foreground mb-6">
            Start a new chat to begin interacting with AI models
          </p>
          <Button onClick={createNewThread}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Your First Chat
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {threads.map((thread) => (
            <Card
              key={thread.id}
              className="overflow-hidden hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="line-clamp-1">
                      {thread.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      {getVisibilityIcon(thread.visibility as VisibilityType)}
                      <span>
                        {thread.visibility.charAt(0).toUpperCase() +
                          thread.visibility.slice(1)}
                      </span>
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteThread(thread.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-sm text-muted-foreground">
                  Model: {getModelLabel(thread.model_id)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Last message: {formatTimestamp(new Date(thread.last_message_at))}
                </p>
              </CardContent>
              <CardFooter className="bg-muted/30 pt-2">
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => router.push(`/chat/${thread.id}`)}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Open Chat
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

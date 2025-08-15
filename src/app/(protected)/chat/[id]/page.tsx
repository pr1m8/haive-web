"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { AssistantUIChat } from "@/components/chat/assistant-ui-chat";
import { chatLogger } from "@/lib/utils/logger";
import { LoadingSpinner } from "@haive/ui"

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [threadId, setThreadId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthAndLoadThread = async () => {
      const { id } = await params;
      chatLogger.debug("Loading thread page", "checkAuth", { threadId: id });
      
      // Create client-side Supabase client
      const supabase = createClient();
      
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        chatLogger.warn("No authenticated user, redirecting", "checkAuth");
        router.push("/login");
        return;
      }
      
      chatLogger.debug("User authenticated", "checkAuth", { userId: user.id, threadId: id });

      // Validate that the ID is a valid UUID format
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        chatLogger.error("Invalid thread ID format", "checkAuth", { threadId: id });
        router.push("/chat");
        return;
      }

      setThreadId(id);
      setLoading(false);
    };

    checkAuthAndLoadThread();
  }, [params, router]);

  if (loading || !threadId) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" text="Loading conversation..." />
      </div>
    );
  }

  return <AssistantUIChat threadId={threadId} className="h-screen" />;
}

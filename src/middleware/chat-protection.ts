import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

/**
 * Middleware to protect chat routes
 * - Verifies authentication
 * - Validates access permissions for specific chat threads
 */
export async function chatProtectionMiddleware(
  req: NextRequest,
  res: NextResponse,
) {
  try {
    // Extract the URL and pathname
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Skip middleware for non-chat routes
    if (!pathname.startsWith("/chat")) {
      return NextResponse.next();
    }

    // Create Supabase client
    const supabase = createClient(req);

    // Get user session
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // If no session, redirect to login
    if (!session) {
      const redirectUrl = new URL("/login", req.url);
      redirectUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Check thread-specific access for thread detail routes
    const threadMatch = pathname.match(/^\/chat\/([a-zA-Z0-9-]+)/);
    if (threadMatch && threadMatch[1]) {
      const threadId = threadMatch[1];

      // Query to check if the user has access to this thread
      const { data: thread, error } = await supabase
        .from("chats.threads")
        .select("user_id, visibility")
        .eq("id", threadId)
        .single();

      // If thread doesn't exist or there was an error
      if (error || !thread) {
        return NextResponse.redirect(new URL("/chat", req.url));
      }

      // Check access permissions
      const userId = session.user.id;

      // Direct access if the user owns the thread or it's public
      if (thread.user_id === userId || thread.visibility === "public") {
        return NextResponse.next();
      }

      // For team threads, check team access
      if (thread.visibility === "team") {
        const { data: teamAccess } = await supabase
          .from("chats.team_access")
          .select("team_id")
          .eq("thread_id", threadId);

        if (teamAccess && teamAccess.length > 0) {
          const teamIds = teamAccess.map((access) => access.team_id);

          // Check if user is in any of these teams
          const { data: teamMembership, error: teamError } = await supabase
            .from("public.team_members")
            .select("team_id")
            .eq("user_id", userId)
            .in("team_id", teamIds);

          if (!teamError && teamMembership && teamMembership.length > 0) {
            return NextResponse.next();
          }
        }
      }

      // If we get here, the user doesn't have access
      return NextResponse.redirect(new URL("/chat", req.url));
    }

    // For general chat routes without a specific thread, just verify auth
    return NextResponse.next();
  } catch (error) {
    console.error("Chat protection middleware error:", error);

    // Fallback to the login page on error
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

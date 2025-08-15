import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/middleware";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  console.log("[MIDDLEWARE] Handling request path:", request.nextUrl.pathname);
  
  const response = NextResponse.next();
  const supabase = createClient(request, response);

  // Use getUser instead of getSession for better security
  const {
    data: { user },
  } = await supabase.auth.getUser();
  
  console.log("[MIDDLEWARE] User authenticated:", !!user);

  // Get the path
  const path = request.nextUrl.pathname;

  // If the user is not authenticated and trying to access protected routes
  if (!user) {
    // Protect chat routes
    if (path.startsWith("/chat")) {
      console.log("[MIDDLEWARE] Unauthenticated user trying to access chat route, redirecting to login");
      const redirectUrl = new URL("/login", request.url);
      redirectUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(redirectUrl);
    }
  }
  // If the user is authenticated
  else {
    console.log("[MIDDLEWARE] Authenticated user, user ID:", user.id);
    
    // Get the user's profile from Supabase
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .single();
    
    console.log("[MIDDLEWARE] User profile:", profile);

    // Check for onboarding if needed
    if (
      profile &&
      profile.onboarding_completed === false &&
      !path.startsWith("/onboarding")
    ) {
      console.log("[MIDDLEWARE] Redirecting to onboarding");
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }

    // Special protection for chat thread access
    if (path.startsWith("/chat/")) {
      console.log("[MIDDLEWARE] Chat detail route detected");
      const threadMatch = path.match(/^\/chat\/([a-zA-Z0-9-]+)/);
      if (threadMatch && threadMatch[1]) {
        const threadId = threadMatch[1];
        console.log("[MIDDLEWARE] Thread ID:", threadId);

        try {
          // Check if the user has access to this thread
          const { data: thread, error } = await supabase
            .from("chat_threads") // This will use the public view that maps to chats.threads
            .select("user_id, visibility")
            .eq("id", threadId)
            .single();
          
          console.log("[MIDDLEWARE] Thread data:", thread, "Error:", error?.message);

          if (error || !thread) {
            console.log("[MIDDLEWARE] Thread not found, redirecting to /chat");
            return NextResponse.redirect(new URL("/chat", request.url));
          }

          // Direct access if the user owns the thread or it's public
          if (thread.user_id === user.id || thread.visibility === "public") {
            console.log("[MIDDLEWARE] User owns thread or thread is public, allowing access");
            // Allow access
            return response;
          }

          // For team threads, check team access
          if (thread.visibility === "team") {
            console.log("[MIDDLEWARE] Team thread, checking team access");
            const { data: teamAccess } = await supabase
              .from("chat_team_access")
              .select("team_id")
              .eq("thread_id", threadId);

            console.log("[MIDDLEWARE] Team access:", teamAccess);
            
            if (teamAccess && teamAccess.length > 0) {
              const teamIds = teamAccess.map((access) => access.team_id);

              // Check if user is in any of these teams
              const { data: teamMembership } = await supabase
                .from("team_members")
                .select("team_id")
                .eq("user_id", user.id)
                .in("team_id", teamIds);

              console.log("[MIDDLEWARE] Team membership:", teamMembership);
              
              if (teamMembership && teamMembership.length > 0) {
                console.log("[MIDDLEWARE] User has team access, allowing");
                // Allow access
                return response;
              }
            }
          }

          // If we get here, the user doesn't have access
          console.log("[MIDDLEWARE] User doesn't have access, redirecting to /chat");
          return NextResponse.redirect(new URL("/chat", request.url));
        } catch (error) {
          console.error("[MIDDLEWARE] Error checking thread access:", error);
          return NextResponse.redirect(new URL("/chat", request.url));
        }
      }
    }
  }

  console.log("[MIDDLEWARE] Allowing request to proceed");
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/* (image files)
     * - Public routes (login, signup, etc)
     */
    "/((?!_next/static|_next/image|favicon.ico|images|login|signup|api).*)",
  ],
};

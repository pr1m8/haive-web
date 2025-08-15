"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "../globals.css";
import "../theme-variables.css";
import { CleanSidebar } from "@/components/clean-sidebar";
import { EnhancedThemeMenu } from "@/components/theme";
import { createClient } from "@/utils/supabase/client";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check auth status
    const checkAuth = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      // If no session, redirect to login
      if (!data.session) {
        router.push('/login');
      } else {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Remove the problematic body class manipulation

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar - fixed positioning, doesn't affect layout flow */}
      <CleanSidebar />
      
      {/* Main content area - accounts for sidebar width with margin */}
      <div className="ml-16 min-h-screen">
        <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-xl font-medium text-foreground flex items-center">
            <span className="text-primary mr-2">•</span>
            Staidium AI
          </h1>
          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <input
                type="search"
                placeholder="Search..."
                className="w-full h-9 px-3 py-2 bg-secondary/50 text-foreground rounded-md border border-border placeholder:text-muted-foreground"
              />
            </div>
            <EnhancedThemeMenu />
          </div>
        </header>
        <main className="bg-background p-6">
          <div className="w-full max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

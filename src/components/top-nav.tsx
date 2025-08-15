"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { ThemeMenu } from "@/components/theme-menu";
import { useState } from "react";

export function TopNav() {
  const pathname = usePathname();
  const [showThemeEditor, setShowThemeEditor] = useState(false);

  // Determine the page title based on the current path
  const getPageTitle = () => {
    if (pathname === "/dashboard") return "Dashboard";
    if (pathname === "/profile") return "Profile";
    if (pathname === "/playground") return "Playground";
    if (pathname.startsWith("/marketplace")) return "Marketplace";

    // Extract the last part of the path for other routes
    const parts = pathname.split("/");
    return (
      parts[parts.length - 1].charAt(0).toUpperCase() +
      parts[parts.length - 1].slice(1)
    );
  };

  return (
    <div className="w-full flex items-center justify-between px-6">
      <h1 className="text-xl font-medium hidden md:block">Staidium AI</h1>

      <div className="flex items-center gap-4 ml-auto">
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full pl-9 bg-muted/30 border-none"
          />
        </div>

        <ThemeMenu />

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary"></span>
          <span className="sr-only">Notifications</span>
        </Button>
      </div>
    </div>
  );
}

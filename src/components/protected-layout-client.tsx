"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeMenu } from "@/components/theme-menu";

export function ProtectedLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b px-6 flex items-center justify-between">
          <h1 className="text-xl font-medium">
            {pathname === "/dashboard" && "Dashboard"}
            {pathname === "/profile" && "Profile"}
            {pathname === "/playground" && "Playground"}
            {/* Add more path checks as needed */}
          </h1>
          <div className="flex items-center space-x-4">
            <div className="relative w-64">
              <input
                type="search"
                placeholder="Search..."
                className="w-full h-9 px-3 py-2 bg-muted rounded-md"
              />
            </div>
            <ThemeMenu />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  LogOut,
  User,
  PlusCircle,
  ChevronRight,
  SquareTerminal,
  ServerIcon,
  Frame,
  PieChart,
  Flame,
  Trophy,
  Code,
  Zap,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@haive/ui"
import { cn } from "@haive/ui/lib/utils";

interface SidebarProps {
  className?: string;
}

export function CleanSidebar({ className }: SidebarProps) {
  const [userData, setUserData] = React.useState<any>(null);
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  const pathname = usePathname() || "";

  React.useEffect(() => {
    const fetchUserData = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          setUserData({
            user,
            profile,
          });
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  // Primary navigation items - most commonly used
  const navigationItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      isActive: pathname === "/dashboard",
    },
    {
      label: "Chat",
      href: "/chat",
      icon: MessageSquare,
      isActive: pathname.startsWith("/chat") || pathname.startsWith("/assistant-ui"),
    },
    {
      label: "Marketplace",
      href: "/marketplace",
      icon: Frame,
      isActive: pathname.startsWith("/marketplace"),
    },
  ];

  // Developer Tools - group related items
  const developerItems = [
    {
      label: "Playground",
      href: "/playground",
      icon: SquareTerminal,
      isActive: pathname.startsWith("/playground"),
    },
    {
      label: "API Tester",
      href: "/api-test",
      icon: ServerIcon,
      isActive: pathname.startsWith("/api-test"),
    },
  ];

  // Competition & Community
  const competitionItems = [
    {
      label: "Benchmarks",
      href: "/benchmarks",
      icon: PieChart,
      isActive: pathname.startsWith("/benchmarks"),
    },
    {
      label: "Leaderboards",
      href: "/leaderboards",
      icon: Trophy,
      isActive: pathname.startsWith("/leaderboards"),
    },
    {
      label: "Events",
      href: "/events",
      icon: Flame,
      isActive: pathname.startsWith("/events"),
    },
  ];

  const secondaryItems = [
    {
      label: "Settings",
      href: "/settings",
      icon: Settings,
      isActive: pathname.startsWith("/settings"),
    },
    {
      label: "Profile",
      href: "/profile",
      icon: User,
      isActive: pathname.startsWith("/profile"),
    },
  ];

  const displayName =
    userData?.profile?.username ||
    userData?.profile?.display_name ||
    userData?.user?.email?.split("@")[0] ||
    "User";

  const avatarUrl = userData?.profile?.avatar_url || "";
  const avatarFallback = displayName.charAt(0).toUpperCase();

  return (
    <TooltipProvider delayDuration={500}>
      <div
        className={cn(
          "fixed left-0 top-0 z-40 h-full bg-background border-r border-border transition-all duration-150 ease-in-out",
          isCollapsed ? "w-16" : "w-64",
          className
        )}
        onMouseEnter={() => {
          setIsCollapsed(false);
        }}
        onMouseLeave={() => {
          setIsCollapsed(true);
        }}
      >
        <div className="flex flex-col h-full">
        {/* Header */}
        <div className={cn(
          "flex h-16 items-center border-b border-border/50 transition-all duration-150",
          isCollapsed ? "justify-center px-2" : "px-4"
        )}>
          {isCollapsed ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-bold shadow-sm">
              S
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-bold shadow-sm">
                S
              </div>
              <span className="font-semibold">
                Staidium
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className={cn(
          "flex-1 space-y-1 overflow-hidden transition-all duration-150",
          isCollapsed ? "px-2 py-3" : "px-3 py-3"
        )}>
          {/* New Chat Button */}
          {isCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="default"
                  size="icon"
                  className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 flex items-center justify-center"
                  asChild
                >
                  <a href="/chat">
                    <PlusCircle className="h-4 w-4" />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="ml-2">
                New Chat
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              variant="default"
              size="default"
              className="w-full justify-start bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 px-3"
              asChild
            >
              <a href="/chat">
                <PlusCircle className="h-4 w-4" />
                <span className="ml-2">New Chat</span>
              </a>
            </Button>
          )}

          {/* Main Navigation */}
          <nav className="space-y-1 pt-2 overflow-hidden">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const linkContent = (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-lg py-2 text-sm transition-all duration-100 hover:bg-accent",
                    item.isActive
                      ? "bg-accent text-accent-foreground font-medium shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                    isCollapsed 
                      ? "justify-center px-0" 
                      : "gap-3 px-3"
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span
                    className={cn(
                      "transition-all duration-150 overflow-hidden whitespace-nowrap",
                      isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                    )}
                  >
                    {item.label}
                  </span>
                </a>
              );
              
              return isCollapsed ? (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    {linkContent}
                  </TooltipTrigger>
                  <TooltipContent side="right" className="ml-2">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              ) : (
                linkContent
              );
            })}
          </nav>

          {/* Developer Tools Section */}
          <div className="pt-4 border-t border-border/50">
            {!isCollapsed && (
              <div className="px-3 mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Code className="h-3 w-3" />
                  <span>DEVELOPER</span>
                </div>
              </div>
            )}
            <nav className="space-y-1">
              {developerItems.map((item) => {
                const Icon = item.icon;
                const linkContent = (
                  <a
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-lg py-2 text-sm transition-all duration-100 hover:bg-accent",
                      item.isActive
                        ? "bg-accent text-accent-foreground font-medium shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                      isCollapsed 
                        ? "justify-center px-0" 
                        : "gap-3 px-3"
                    )}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span
                      className={cn(
                        "transition-all duration-150 overflow-hidden whitespace-nowrap",
                        isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                      )}
                    >
                      {item.label}
                    </span>
                  </a>
                );
                
                return isCollapsed ? (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      {linkContent}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="ml-2">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  linkContent
                );
              })}
            </nav>
          </div>

          {/* Competition Section */}
          <div className="pt-4 border-t border-border/50">
            {!isCollapsed && (
              <div className="px-3 mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Zap className="h-3 w-3" />
                  <span>COMPETE</span>
                </div>
              </div>
            )}
            <nav className="space-y-1">
              {competitionItems.map((item) => {
                const Icon = item.icon;
                const linkContent = (
                  <a
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-lg py-2 text-sm transition-all duration-100 hover:bg-accent",
                      item.isActive
                        ? "bg-accent text-accent-foreground font-medium shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                      isCollapsed 
                        ? "justify-center px-0" 
                        : "gap-3 px-3"
                    )}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span
                      className={cn(
                        "transition-all duration-150 overflow-hidden whitespace-nowrap",
                        isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                      )}
                    >
                      {item.label}
                    </span>
                  </a>
                );
                
                return isCollapsed ? (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      {linkContent}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="ml-2">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  linkContent
                );
              })}
            </nav>
          </div>

          {/* Secondary Navigation */}
          <div className="border-t border-border/50 pt-4 mt-4">
            <nav className="space-y-1">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const linkContent = (
                  <a
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-lg py-2 text-sm transition-all duration-100 hover:bg-accent",
                      item.isActive
                        ? "bg-accent text-accent-foreground font-medium shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                      isCollapsed 
                        ? "justify-center px-0" 
                        : "gap-3 px-3"
                    )}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span
                      className={cn(
                        "transition-all duration-150 overflow-hidden whitespace-nowrap",
                        isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                      )}
                    >
                      {item.label}
                    </span>
                  </a>
                );
                
                return isCollapsed ? (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      {linkContent}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="ml-2">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  linkContent
                );
              })}
            </nav>
          </div>
        </div>

        {/* User Section */}
        <div className={cn(
          "border-t border-border/50 bg-muted/20 transition-all duration-150",
          isCollapsed ? "p-2" : "p-3"
        )}>
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 border border-border/50 shadow-sm">
              <AvatarImage src={avatarUrl} />
              <AvatarFallback className="text-xs">
                {avatarFallback}
              </AvatarFallback>
            </Avatar>
            <div
              className={cn(
                "min-w-0 flex-1 transition-all duration-150 overflow-hidden",
                isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
              )}
            >
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {userData?.user?.email}
              </p>
            </div>
          </div>
          
          {isCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2 text-muted-foreground hover:text-foreground justify-center px-0"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="ml-2">
                Logout
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2 text-muted-foreground hover:text-foreground justify-start px-3"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 flex-shrink-0" />
              <span className="ml-2">Logout</span>
            </Button>
          )}
        </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
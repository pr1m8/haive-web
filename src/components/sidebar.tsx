"use client";
import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { Separator } from "@haive/ui"
import { cn } from "@haive/ui/lib/utils";
import {
  IconDashboard,
  IconBuildingStore,
  IconCode,
  IconTrophy,
  IconChartBar,
  IconChartPie,
  IconUsers,
  IconBrain,
  IconSettings,
  IconLogout,
  IconUser,
  IconCalendarEvent,
  IconPalette,
} from "@tabler/icons-react";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [userData, setUserData] = React.useState<any>(null);

  React.useEffect(() => {
    const fetchUserData = async () => {
      const {
        data: { session },
      } = await supabase.auth.getUser();
      if (session) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        setUserData({
          session,
          profile,
        });
      }
    };

    fetchUserData();

    // Only run on mount, not on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const mainLinks = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <IconDashboard stroke={1.5} />,
    },
    {
      label: "Marketplace",
      href: "/marketplace",
      icon: <IconBuildingStore stroke={1.5} />,
    },
    {
      label: "Agent Composer",
      href: "/marketplace/composer",
      icon: <IconCode stroke={1.5} />,
    },
    {
      label: "Benchmarks",
      href: "/benchmarks",
      icon: <IconTrophy stroke={1.5} />,
    },
    {
      label: "Events",
      href: "/events",
      icon: <IconCalendarEvent stroke={1.5} />,
    },
  ];

  const analyticsLinks = [
    {
      label: "Markets",
      href: "/markets",
      icon: <IconChartBar stroke={1.5} />,
    },
    {
      label: "Leaderboards",
      href: "/leaderboards",
      icon: <IconChartPie stroke={1.5} />,
    },
    {
      label: "Community",
      href: "/community",
      icon: <IconUsers stroke={1.5} />,
    },
  ];

  const resourceLinks = [
    {
      label: "AI Academy",
      href: "/academy",
      icon: <IconBrain stroke={1.5} />,
    },
    {
      label: "Playground",
      href: "/playground",
      icon: <IconPalette stroke={1.5} />,
    },
    {
      label: "Settings",
      href: "/settings",
      icon: <IconSettings stroke={1.5} />,
    },
    {
      label: "Profile",
      href: "/profile",
      icon: <IconUser stroke={1.5} />,
    },
  ];

  return (
    <div className="h-full w-64 border-r flex flex-col bg-background">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
            S
          </div>
          <span className="font-semibold text-lg">Staidium</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 flex flex-col gap-6 px-3 py-6 overflow-y-auto">
        {/* Main Links */}
        <div>
          <div className="px-3 mb-2">
            <p className="text-xs font-medium text-muted-foreground">MAIN</p>
          </div>
          <nav className="space-y-1">
            {mainLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center h-10 px-3 rounded-md text-sm transition-colors",
                  pathname === link.href
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground hover:bg-primary/10 dark:hover:bg-primary/20",
                )}
              >
                <span className="mr-3 h-5 w-5">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Analytics Links */}
        <div>
          <Separator className="my-1" />
          <div className="px-3 my-2">
            <p className="text-xs font-medium text-muted-foreground">
              ANALYTICS
            </p>
          </div>
          <nav className="space-y-1">
            {analyticsLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center h-10 px-3 rounded-md text-sm transition-colors",
                  pathname === link.href
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground hover:bg-primary/10 dark:hover:bg-primary/20",
                )}
              >
                <span className="mr-3 h-5 w-5">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Resource Links */}
        <div>
          <Separator className="my-1" />
          <div className="px-3 my-2">
            <p className="text-xs font-medium text-muted-foreground">
              RESOURCES
            </p>
          </div>
          <nav className="space-y-1">
            {resourceLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center h-10 px-3 rounded-md text-sm transition-colors",
                  pathname === link.href
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground hover:bg-primary/10 dark:hover:bg-primary/20",
                )}
              >
                <span className="mr-3 h-5 w-5">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="mt-auto border-t p-4">
        {userData ? (
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border">
              <AvatarImage
                src={userData.profile?.avatar_url}
                alt={userData.session.user.email}
              />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {userData.session.user.email?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {userData.session.user.email?.split("@")[0] || "User"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {userData.session.user.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-destructive/10 text-destructive transition-colors"
              title="Logout"
            >
              <IconLogout size={18} stroke={1.5} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-muted rounded animate-pulse" />
              <div className="h-2 bg-muted rounded animate-pulse w-4/5" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

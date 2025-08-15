"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  LogOut,
  User,
  LayoutDashboard,
  Trophy,
  Flame,
  GraduationCap,
  Users,
  School,
  ServerIcon,
  MessageSquare,
  Plug,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"

// User role types
type UserRole = "developer" | "bettor" | "enterprise" | "explorer";

export function AppSidebar() {
  const [userData, setUserData] = React.useState<any>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname() || "";
  // Default to explorer for new users
  const [userRole, setUserRole] = React.useState<UserRole>("explorer");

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

          // Set user role if available in profile
          if (profile?.user_role) {
            setUserRole(profile.user_role);
          }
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

  // Handle hover for desktop sidebar
  const handleMouseEnter = () => setIsOpen(true);
  const handleMouseLeave = () => setIsOpen(false);

  // Get username from profile
  const displayName =
    userData?.profile?.username ||
    userData?.profile?.display_name ||
    userData?.user?.email?.split("@")[0] ||
    "User";

  const userEmail = userData?.user?.email || "";
  const avatarUrl = userData?.profile?.avatar_url || "";
  const avatarFallback = displayName.charAt(0).toUpperCase();
  const level = userData?.profile?.level || 1;

  const pathStartsWith = (path: string) => pathname.startsWith(path);

  // Role-based display names
  const roleNames: Record<UserRole, string> = {
    developer: "Builder",
    bettor: "Predictor",
    enterprise: "Analyst",
    explorer: "Explorer",
  };

  // Navigation links with role priorities (lower number = higher priority)
  const navigationLinks = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      isActive: pathname === "/dashboard",
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: 1,
    },
    {
      label: "Chat",
      href: "/chat",
      icon: <MessageSquare className="h-5 w-5" />,
      isActive: pathStartsWith("/chat"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: 2,
    },
    {
      label: "Marketplace",
      href: "/marketplace",
      icon: <Frame className="h-5 w-5" />,
      isActive: pathStartsWith("/marketplace"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "developer" ? 3 : 4,
    },
    {
      label: "Benchmarks",
      href: "/benchmarks",
      icon: <PieChart className="h-5 w-5" />,
      isActive: pathStartsWith("/benchmarks"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "developer" || userRole === "enterprise" ? 2 : 4,
    },
    {
      label: "Events",
      href: "/events",
      icon: <Flame className="h-5 w-5" />,
      isActive: pathStartsWith("/events"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: 3,
    },
    {
      label: "Markets",
      href: "/markets",
      icon: <GalleryVerticalEnd className="h-5 w-5" />,
      isActive: pathStartsWith("/markets"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "bettor" ? 2 : 4,
    },
    {
      label: "Leaderboards",
      href: "/leaderboards",
      icon: <Trophy className="h-5 w-5" />,
      isActive: pathStartsWith("/leaderboards"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: 3,
    },
    {
      label: "Community",
      href: "/community",
      icon: <Users className="h-5 w-5" />,
      isActive: pathStartsWith("/community"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: 5,
    },
    {
      label: "AI Academy",
      href: "/academy",
      icon: <GraduationCap className="h-5 w-5" />,
      isActive: pathStartsWith("/academy"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "explorer" ? 2 : 6,
    },
    {
      label: "Playground",
      href: "/playground",
      icon: <SquareTerminal className="h-5 w-5" />,
      isActive: pathStartsWith("/playground"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "developer" ? 3 : 7,
    },
    {
      label: "API Test",
      href: "/api-test",
      icon: <ServerIcon className="h-5 w-5" />,
      isActive: pathStartsWith("/api-test"),
      forRoles: ["developer", "bettor", "enterprise", "explorer"],
      priority: userRole === "developer" ? 3 : 7,
    },
  ];

  // Settings and profile links
  const settingsLinks = [
    {
      label: "Integrations",
      href: "/integrations",
      icon: <Plug className="h-5 w-5" />,
      isActive: pathStartsWith("/integrations"),
    },
    {
      label: "Settings",
      href: "/settings",
      icon: <Settings2 className="h-5 w-5" />,
      isActive: pathStartsWith("/settings"),
    },
    {
      label: "Profile",
      href: "/profile",
      icon: <User className="h-5 w-5" />,
      isActive: pathStartsWith("/profile"),
    },
  ];

  // Filter and sort links based on user role
  const filteredLinks = navigationLinks
    .filter((link) => link.forRoles.includes(userRole as UserRole))
    .sort((a, b) => a.priority - b.priority);

  return (
    <div
      className={`h-screen bg-card border-r border-border flex-shrink-0 transition-all duration-200 ease-out ${
        isOpen ? "w-64" : "w-16"
      }`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex flex-col h-full">
        <div className="h-16 border-b border-border flex items-center px-4">
          <a href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center text-primary-foreground text-lg font-semibold shadow-sm">
              S
            </div>
            <span
              className={`font-semibold text-foreground transition-opacity duration-200 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              Staidium
            </span>
          </a>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {filteredLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  link.isActive
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                <span
                  className={
                    link.isActive ? "text-primary" : "text-muted-foreground"
                  }
                >
                  {link.icon}
                </span>
                <span
                  className={`transition-opacity duration-200 text-left ${
                    isOpen ? "opacity-100" : "opacity-0 absolute"
                  }`}
                >
                  {link.label}
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-6 pt-6 border-t border-border px-3">
            <div
              className={`text-xs font-semibold text-muted-foreground mb-3 px-3 transition-opacity duration-200 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              SETTINGS
            </div>
            <nav className="space-y-1">
              {settingsLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    link.isActive
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <span
                    className={
                      link.isActive ? "text-primary" : "text-muted-foreground"
                    }
                  >
                    {link.icon}
                  </span>
                  <span
                    className={`transition-opacity duration-200 text-left ${
                      isOpen ? "opacity-100" : "opacity-0 absolute"
                    }`}
                  >
                    {link.label}
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-auto border-t border-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={avatarUrl} />
              <AvatarFallback className="bg-secondary text-secondary-foreground">
                {avatarFallback}
              </AvatarFallback>
            </Avatar>
            <div
              className={`overflow-hidden transition-opacity duration-200 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="flex items-center gap-1">
                <p className="text-sm font-medium text-foreground">
                  {displayName}
                </p>
                <span className="text-xs px-1.5 py-0.5 rounded-sm bg-primary/10 text-primary">
                  Lvl {level}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {roleNames[userRole as UserRole]}
              </p>
            </div>
          </div>
          <button
            className={`w-full flex items-center gap-2 text-sm mt-2 px-3 py-2 rounded-md text-foreground hover:bg-muted/70 transition-opacity duration-200 ${
              isOpen ? "opacity-100" : "opacity-0 h-0 overflow-hidden"
            }`}
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 text-muted-foreground" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}

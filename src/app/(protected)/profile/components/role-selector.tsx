"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Loader2 } from "lucide-react";
import { toast } from "@haive/ui"

// User role types
type UserRole = "developer" | "bettor" | "enterprise" | "explorer";

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: string;
}

export function RoleSelector({ currentRole }: { currentRole?: UserRole }) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    currentRole || "explorer",
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const roleOptions: RoleOption[] = [
    {
      id: "developer",
      title: "Builder",
      description: "I want to create and test AI agents",
      icon: "🧠",
    },
    {
      id: "bettor",
      title: "Predictor",
      description: "I want to bet on agent outcomes",
      icon: "📈",
    },
    {
      id: "enterprise",
      title: "Analyst",
      description: "I need to evaluate agents for business use",
      icon: "🏢",
    },
    {
      id: "explorer",
      title: "Explorer",
      description: "I'm just looking around for now",
      icon: "🔍",
    },
  ];

  const updateUserRole = async () => {
    setIsUpdating(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ user_role: selectedRole })
        .eq("id", (await supabase.auth.getUser()).data.user?.id);

      if (error) throw error;

      toast({
        title: "Role updated",
        description: `Your role is now set to ${roleOptions.find((r) => r.id === selectedRole)?.title}`,
      });

      // Reload the page to reflect changes
      window.location.reload();
    } catch (error) {
      console.error("Error updating user role:", error);
      toast({
        title: "Error updating role",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Your Role</CardTitle>
        <CardDescription>
          This will personalize your Staidium experience
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roleOptions.map((role) => (
            <div
              key={role.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                selectedRole === role.id
                  ? "border-primary bg-primary/5"
                  : "hover:border-muted-foreground/50"
              }`}
              onClick={() => setSelectedRole(role.id)}
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">{role.icon}</div>
                <div>
                  <h3 className="font-medium">{role.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {role.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={updateUserRole}
          disabled={isUpdating || selectedRole === currentRole}
        >
          {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {selectedRole === currentRole ? "Current Role" : "Update Role"}
        </Button>
      </CardFooter>
    </Card>
  );
}

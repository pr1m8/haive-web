"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Input } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Loader2 } from "lucide-react";

// User role types
type UserRole = "developer" | "bettor" | "enterprise" | "explorer";

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: string;
}

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>("explorer");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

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

  const handleNext = () => {
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("User not found");

      // Update the user's profile
      const { error } = await supabase
        .from("profiles")
        .update({
          user_role: selectedRole,
          display_name: displayName || undefined,
          bio: bio || undefined,
          onboarding_completed: true,
        })
        .eq("id", user.id);

      if (error) throw error;

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (error) {
      console.error("Error completing onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Staidium AI</CardTitle>
          <CardDescription>
            Let's get you set up in just a few steps
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">
                What brings you to Staidium?
              </h3>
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
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Tell us about yourself</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Display Name
                  </label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How you'll be known in the community"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Bio (Optional)
                  </label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell the community a bit about yourself"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          )}
          {step === 1 && (
            <Button onClick={handleNext} className="ml-auto">
              Next
            </Button>
          )}
          {step === 2 && (
            <Button onClick={handleComplete} disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Complete Setup
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

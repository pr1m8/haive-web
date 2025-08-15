"use client";

import { Button } from "@haive/ui"
import { createClient } from "@/utils/supabase/client";
import { Github, Twitter } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface SocialAuthButtonsProps {
  redirectTo?: string;
}

export function SocialAuthButtons({
  redirectTo = "/dashboard",
}: SocialAuthButtonsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleSocialLogin = async (
    provider: "github" | "twitter" | "google",
  ) => {
    try {
      setIsLoading(provider);
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirect_to=${redirectTo}`,
          queryParams:
            provider === "google"
              ? {
                  access_type: "offline",
                  prompt: "consent",
                }
              : undefined,
        },
      });

      if (error) {
        console.error("Error signing in with OAuth:", error);
        toast.error(`${provider} sign-in failed: ${error.message}`);
        setIsLoading(null);
      }
    } catch (error) {
      console.error("Unexpected error during social login:", error);
      toast.error("An unexpected error occurred during sign-in");
      setIsLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Button
        variant="outline"
        onClick={() => handleSocialLogin("github")}
        className="w-full"
        type="button"
        disabled={isLoading !== null}
      >
        <Github className="mr-2 h-4 w-4" />
        {isLoading === "github" ? "Loading..." : "GitHub"}
      </Button>
      <Button
        variant="outline"
        onClick={() => handleSocialLogin("twitter")}
        className="w-full"
        type="button"
        disabled={isLoading !== null}
      >
        <Twitter className="mr-2 h-4 w-4" />
        {isLoading === "twitter" ? "Loading..." : "Twitter"}
      </Button>
      <Button
        variant="outline"
        onClick={() => handleSocialLogin("google")}
        className="w-full"
        type="button"
        disabled={isLoading !== null}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="mr-2 h-4 w-4"
          width="18"
          height="18"
          viewBox="0 0 18 18"
        >
          <path
            fill="currentColor"
            d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"
          />
          <path
            fill="currentColor"
            d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"
          />
          <path
            fill="currentColor"
            d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"
          />
          <path
            fill="currentColor"
            d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"
          />
        </svg>
        {isLoading === "google" ? "Loading..." : "Google"}
      </Button>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const handleLogout = async () => {
      try {
        await supabase.auth.signOut();
        router.push("/login");
      } catch (error) {
        console.error("Error during logout:", error);
        // Redirect to login even if there's an error
        router.push("/login");
      }
    };

    handleLogout();

    // Only depend on router, not on supabase.auth which might change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="card p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Logging out...</h1>
        <p className="text-muted-foreground">
          Please wait while we log you out.
        </p>
      </div>
    </div>
  );
}

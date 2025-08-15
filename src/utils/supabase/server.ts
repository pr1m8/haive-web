// utils/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { getWebEnvConfig } from "@haive/config/env";

export const createClient = async () => {
  const cookieStore = await cookies();
  const envConfig = getWebEnvConfig();

  return createServerClient<Database>(
    envConfig.supabase.url,
    envConfig.supabase.anonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    },
  );
};

// Typed authentication helpers
export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return {
    user: user ? user : null,
    error: error ? error : null,
  };
}

export async function getUserSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    user: user ? user : null,
    session: user ? await supabase.auth.getSession() : null,
  };
}

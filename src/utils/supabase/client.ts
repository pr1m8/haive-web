import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getWebEnvConfig } from "@haive/config/env";

// Create a single instance of the Supabase client to be reused
let supabaseClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createClient() {
  // Return the existing client if already created
  if (supabaseClient) {
    return supabaseClient;
  }

  // Get environment configuration
  const envConfig = getWebEnvConfig();
  
  // Create a new client only once
  supabaseClient = createBrowserClient<Database>(
    envConfig.supabase.url,
    envConfig.supabase.anonKey,
  );

  return supabaseClient;
}

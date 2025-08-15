import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

// Version that requires both request and response (for setting cookies)
export function createClient(request: NextRequest, response?: NextResponse) {
  // Use empty strings as fallbacks to prevent crashing during development
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseKey) {
    console.warn(
      "Supabase URL or Key is missing! Authentication will not work properly.",
    );
  }

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value;
      },
      set(
        name: string,
        value: string,
        options: {
          path: string;
          maxAge: number;
          domain: string;
          sameSite: "lax" | "strict" | "none";
          secure: boolean;
        },
      ) {
        // This sets cookies on the response
        request.cookies.set({
          name,
          value,
          ...options,
        });

        // Only set cookies on the response if it exists
        if (response) {
          response.cookies.set({
            name,
            value,
            ...options,
          });
        }
      },
      remove(
        name: string,
        options: {
          path: string;
          domain: string;
          sameSite: "lax" | "strict" | "none";
          secure: boolean;
        },
      ) {
        // This removes cookies from the response
        request.cookies.set({
          name,
          value: "",
          ...options,
        });

        // Only remove cookies from the response if it exists
        if (response) {
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        }
      },
    },
  });
}

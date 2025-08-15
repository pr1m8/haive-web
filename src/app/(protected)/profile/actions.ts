"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  const username = formData.get("username") as string;
  const displayName = formData.get("display_name") as string;
  const avatarUrl = formData.get("avatar_url") as string;

  if (!username) {
    return { success: false, error: "Username is required" };
  }

  // Check if username is already taken
  const { data: existingUser } = await supabase
    .from("profiles")
    .select("username")
    .eq("username", username)
    .neq("id", user.id)
    .maybeSingle();

  if (existingUser) {
    return { success: false, error: "Username already taken" };
  }

  // Update profile
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    username,
    display_name: displayName,
    avatar_url: avatarUrl,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function createTeam(formData: FormData) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name) {
    return { success: false, error: "Team name is required" };
  }

  // Create the team
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .insert({
      name,
      description,
      owner_id: user.id,
    })
    .select()
    .single();

  if (teamError) {
    return { success: false, error: teamError.message };
  }

  revalidatePath("/profile");
  return { success: true, team };
}

export async function createApiKey(formData: FormData) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  const keyName = formData.get("key_name") as string;

  if (!keyName) {
    return { success: false, error: "Key name is required" };
  }

  // Generate a random API key with prefix
  const apiKey = `sk_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 10)}`;

  // Create the API key in the public.api_keys table
  const { error } = await supabase.from("api_keys").insert({
    user_id: user.id,
    name: keyName,
    api_key: apiKey,
    is_active: true,
    expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year expiry
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  return { success: true, apiKey };
}

export async function deleteApiKey(keyId: string) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  // Delete the API key (only if it belongs to the user)
  const { error } = await supabase
    .from("api_keys")
    .delete()
    .eq("id", keyId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function fetchApiKeys() {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    // Fetch API keys that belong to this user
    const { data, error } = await supabase
      .from("api_keys")
      .select("id, name, api_key, created_at, expires_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    // Ensure we always return an array
    const apiKeysArray = Array.isArray(data) ? data : [];

    return { success: true, apiKeys: apiKeysArray };
  } catch (error: any) {
    console.error("Error fetching API keys:", error);
    return { success: false, error: error.message };
  }
}

export async function fetchSecrets() {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    // Use a raw SQL query to fetch data from the vault.secrets table
    // The vault.secrets table doesn't have a created_by column according to the schema
    // We need to modify this query to get provider secrets
    const { data, error } = await supabase.rpc("execute_sql", {
      sql: `SELECT id, name, description, created_at, updated_at 
              FROM vault.secrets 
              WHERE name LIKE 'PROVIDER_%' 
              ORDER BY created_at DESC`,
    });

    if (error) {
      throw error;
    }

    // Explicitly convert the result to an array
    let secretsArray: any[] = [];
    if (data && typeof data === "object") {
      try {
        // Convert the data to a JSON string and parse it back to ensure it's an array
        secretsArray = JSON.parse(JSON.stringify(data));
        if (!Array.isArray(secretsArray)) {
          secretsArray = [];
        }
      } catch (e) {
        console.error("Error parsing secrets data", e);
      }
    }

    return { success: true, secrets: secretsArray };
  } catch (error: any) {
    console.error("Error fetching secrets:", error);
    return { success: false, error: error.message };
  }
}

export async function createSecret(formData: FormData) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    const isProviderSecret = formData.get("provider_name") !== null;

    let secretName: string;
    let secretValue: string;
    let description: string = "";

    if (isProviderSecret) {
      const providerName = formData.get("provider_name") as string;
      secretName = `PROVIDER_${providerName.toUpperCase()}_KEY`;
      secretValue = formData.get("secret_value") as string;
      description = `API key for ${providerName}`;
    } else {
      secretName = formData.get("secret_name") as string;
      secretValue = formData.get("secret_value") as string;
      description = (formData.get("description") as string) || "";
    }

    if (!secretName || !secretValue) {
      return { success: false, error: "Secret name and value are required" };
    }

    // Use the create_secret function via raw SQL
    // The function signature according to the schema is:
    // create_secret(new_secret, new_name?, new_description?, new_key_id?)
    const { data, error } = await supabase.rpc("execute_sql", {
      sql: `SELECT vault.create_secret('${secretValue}', '${secretName}', '${description}') as secret_id`,
    });

    if (error) {
      throw error;
    }

    // Extract the secret ID from the result
    const result = data as Array<any>;
    const secretId = result?.[0]?.secret_id;

    revalidatePath("/profile");
    return { success: true, secretId };
  } catch (error: any) {
    console.error("Error creating secret:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteSecret(secretId: string) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    // Delete the secret using SQL query
    // Removing the created_by filter as it doesn't exist in the table
    const { data, error } = await supabase.rpc("execute_sql", {
      sql: `DELETE FROM vault.secrets WHERE id = '${secretId}'`,
    });

    if (error) {
      throw error;
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting secret:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Interface for environment variables to be imported
 */
interface EnvVariable {
  key: string;
  value: string;
  description?: string;
}

/**
 * Batch import multiple secrets at once from parsed .env file
 */
export async function batchImportSecrets(secretsToImport: EnvVariable[]) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Process each secret, but use a transaction or batch operation if possible
    for (const { key, value, description } of secretsToImport) {
      try {
        // Use the raw SQL to create the secret with the correct function signature
        const { data, error } = await supabase.rpc("execute_sql", {
          sql: `SELECT vault.create_secret(
              '${value.replace(/'/g, "''")}', 
              '${key.replace(/'/g, "''")}}', 
              '${(description || "Imported from .env file").replace(/'/g, "''")}'
            ) as secret_id`,
        });

        if (error) {
          results.failed++;
          results.errors.push(`Failed to import ${key}: ${error.message}`);
        } else {
          results.success++;
        }
      } catch (err: any) {
        results.failed++;
        results.errors.push(`Error processing ${key}: ${err.message}`);
      }
    }

    revalidatePath("/profile");
    return {
      success: results.success > 0,
      imported: results.success,
      failed: results.failed,
      errors: results.errors,
    };
  } catch (error: any) {
    console.error("Error in batch import:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Links a GitHub account to the user's profile
 */
export async function connectGitHubAccount(
  githubUsername: string,
  githubAccessToken?: string,
) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    // Update profile with GitHub information
    const { error } = await supabase
      .from("profiles")
      .update({
        github_username: githubUsername,
        github_access_token: githubAccessToken, // Note: In production, store tokens securely
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    console.error("Error connecting GitHub account:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Removes the GitHub link from a user's profile
 */
export async function disconnectGitHubAccount() {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Authentication error" };
  }

  try {
    // Update profile to remove GitHub information
    const { error } = await supabase
      .from("profiles")
      .update({
        github_username: null,
        github_access_token: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    console.error("Error disconnecting GitHub account:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Initiates the GitHub OAuth flow
 */
export async function initiateGitHubOAuth() {
  // In production, use a real OAuth library or service
  // For now, we'll return a function that can be called client-side
  return {
    success: true,
    url: `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=user:email,read:user`,
  };
}

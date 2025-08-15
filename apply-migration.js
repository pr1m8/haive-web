// Simple Node.js script to apply the chat schema migration
// This uses your .env files for the Supabase connection

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

// Load environment variables from .env and .env.local
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
require("dotenv").config({ path: path.resolve(__dirname, ".env.local") });

// Read migration SQL file
const migrationPath = path.resolve(
  __dirname,
  "supabase/migrations/chat_schema/combined_migration.sql",
);

// Create the combined migration file if it doesn't exist
if (!fs.existsSync(migrationPath)) {
  console.log("Creating combined migration file...");
  const schema = fs.readFileSync(
    path.resolve(
      __dirname,
      "supabase/migrations/chat_schema/20250503100000_chats_schema.sql",
    ),
    "utf8",
  );
  const policies = fs.readFileSync(
    path.resolve(
      __dirname,
      "supabase/migrations/chat_schema/20250503100001_chats_rls_policies.sql",
    ),
    "utf8",
  );
  fs.writeFileSync(migrationPath, schema + "\n\n" + policies);
  console.log("Combined migration file created.");
}

const migrationSQL = fs.readFileSync(migrationPath, "utf8");

// Get Supabase connection details from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  console.error(
    "Error: NEXT_PUBLIC_SUPABASE_URL is not defined in your .env files",
  );
  process.exit(1);
}

if (!supabaseKey) {
  console.error("Error: No Supabase key found in your .env files");
  console.error(
    "You need one of: SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
  process.exit(1);
}

console.log(`Connecting to Supabase at: ${supabaseUrl}`);

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  try {
    console.log("Executing migration SQL...");

    // Method 1: Try using the SQL interface (requires service role key)
    try {
      const { error } = await supabase.rpc("pg_query", {
        query_text: migrationSQL,
      });
      if (error) throw error;
      console.log("Migration applied successfully!");
      return;
    } catch (rpcError) {
      console.log("Could not use RPC method:", rpcError.message);
      console.log("Trying alternative method...");
    }

    // Method 2: Try using SQL functions or direct execution if available
    try {
      const { error } = await supabase.rpc("execute_sql", {
        sql: migrationSQL,
      });
      if (error) throw error;
      console.log("Migration applied successfully!");
      return;
    } catch (executeError) {
      console.log(
        "Could not use execute_sql RPC method:",
        executeError.message,
      );
    }

    // If we get here, we couldn't apply the migration automatically
    console.log("\n------------------------------------------------------");
    console.log("Could not automatically apply the migration.");
    console.log("Please follow these steps to apply it manually:");
    console.log("1. Go to https://app.supabase.com");
    console.log("2. Select your project");
    console.log("3. Go to the SQL Editor");
    console.log(`4. Copy the SQL from: ${migrationPath}`);
    console.log("5. Paste it into the SQL Editor and run it");
    console.log("------------------------------------------------------\n");

    // Display the migration SQL for easy copying
    console.log("Migration SQL:");
    console.log("------------------------------------------------------");
    console.log(migrationSQL.slice(0, 500) + "... [truncated]");
    console.log("------------------------------------------------------");
    console.log(`Full SQL available in: ${migrationPath}`);
  } catch (error) {
    console.error("Error applying migration:", error.message);
  }
}

// Run the migration
applyMigration();

// src/utils/supabase/index.ts
// Re-export all Supabase utilities for easier imports

// Re-export with renaming to avoid conflicts
export { createClient as createBrowserClient } from "./client";
export { createClient as createServerClient } from "./server";

// Other utilities
export * from "./middleware";

// Export API modules separately - importing these directly to avoid circular dependencies
// Use their direct paths when importing them
// export * from './events-api';
// export * from './simulations-api';

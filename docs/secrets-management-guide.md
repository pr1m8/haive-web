# Secrets Management Guide

This guide provides detailed information on how to manage secrets in the Staidium application, including API keys, provider credentials, and other sensitive information.

## Table of Contents

- [Introduction](#introduction)
- [Vault Tables](#vault-tables)
- [Secret Types](#secret-types)
- [Creating and Managing Secrets](#creating-and-managing-secrets)
- [Accessing Secrets in Code](#accessing-secrets-in-code)
- [Best Practices](#best-practices)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)

## Introduction

Staidium uses a secure vault system to store sensitive information such as API keys for third-party services like OpenAI, Anthropic, and other providers. The vault system is implemented using Supabase tables with row-level security (RLS) policies and server-side encryption.

## Vault Tables

The vault schema contains tables for storing different types of secrets:

### vault.secrets

The main table for storing encrypted secrets:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| user_id | uuid | Owner user ID |
| team_id | uuid | Team ID if team-specific |
| type | text | Secret type identifier |
| name | text | User-friendly name |
| description | text | Optional description |
| value | text | Encrypted secret value |
| metadata | jsonb | Additional metadata |
| is_active | boolean | Whether the secret is active |
| last_used_at | timestamp with time zone | Last usage timestamp |
| expires_at | timestamp with time zone | Expiry timestamp (if any) |

### vault.provider_credentials

Maps secrets to specific providers:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| user_id | uuid | Owner user ID |
| team_id | uuid | Team ID if team-specific |
| provider_id | uuid | Reference to provider |
| secret_id | uuid | Reference to secret |
| is_active | boolean | Whether credential is active |
| is_default | boolean | Whether this is the default credential |

## Secret Types

Staidium supports various secret types, each with specific validation rules and usage patterns:

1. **API Keys**: Used for authenticating with third-party services
   - Examples: `openai_api_key`, `anthropic_api_key`, `azure_api_key`

2. **Access Tokens**: Temporary tokens for OAuth-based services
   - Examples: `github_access_token`, `google_access_token`

3. **Connection Strings**: Database and service connection information
   - Examples: `postgres_connection`, `redis_connection`

4. **Certificates**: SSL/TLS certificates and private keys
   - Examples: `ssl_cert`, `client_cert`

## Creating and Managing Secrets

### Creating a Secret

Server-side function for creating a new secret:

```typescript
import { createServerClient } from '@supabase/ssr';
import { Database } from 'src/lib/models/supabase';
import { cookies } from 'next/headers';

export async function createSecret({
  userId,
  type,
  name,
  value,
  teamId = null,
  description = '',
  metadata = {},
}: {
  userId: string;
  type: string;
  name: string;
  value: string;
  teamId?: string | null;
  description?: string;
  metadata?: Record<string, any>;
}) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  const { data, error } = await supabase
    .from('vault.secrets')
    .insert({
      user_id: userId,
      team_id: teamId,
      type,
      name,
      description,
      value, // Encryption happens server-side via triggers
      metadata,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create secret: ${error.message}`);
  }

  return data;
}
```

### Linking a Secret to a Provider

```typescript
export async function linkSecretToProvider({
  userId,
  secretId,
  providerId,
  teamId = null,
  isDefault = false,
}: {
  userId: string;
  secretId: string;
  providerId: string;
  teamId?: string | null;
  isDefault?: boolean;
}) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  // If setting as default, unset any existing defaults
  if (isDefault) {
    await supabase
      .from('vault.provider_credentials')
      .update({ is_default: false })
      .eq('user_id', userId)
      .eq('provider_id', providerId)
      .is('team_id', teamId);
  }

  const { data, error } = await supabase
    .from('vault.provider_credentials')
    .insert({
      user_id: userId,
      team_id: teamId,
      provider_id: providerId,
      secret_id: secretId,
      is_active: true,
      is_default: isDefault,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to link secret to provider: ${error.message}`);
  }

  return data;
}
```

## Accessing Secrets in Code

### Getting a User's Secrets

```typescript
import { createServerClient } from '@supabase/ssr';
import { Database } from 'src/lib/models/supabase';
import { cookies } from 'next/headers';

export async function getUserSecrets(userId: string) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  const { data, error } = await supabase
    .from('vault.secrets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch secrets: ${error.message}`);
  }

  return data;
}
```

### Getting Provider Credentials

```typescript
export async function getProviderCredentials(
  userId: string,
  providerId: string,
  teamId: string | null = null
) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  // Build the query
  let query = supabase
    .from('vault.provider_credentials')
    .select(`
      *,
      vault.secrets(*),
      models.providers(*)
    `)
    .eq('user_id', userId)
    .eq('provider_id', providerId);

  // Add team filter if applicable
  if (teamId) {
    query = query.eq('team_id', teamId);
  } else {
    query = query.is('team_id', null);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch provider credentials: ${error.message}`);
  }

  return data;
}
```

### Getting Default Credential for a Provider

```typescript
export async function getDefaultProviderCredential(
  userId: string,
  providerId: string,
  teamId: string | null = null
) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  // Build the query
  let query = supabase
    .from('vault.provider_credentials')
    .select(`
      *,
      vault.secrets(*),
      models.providers(*)
    `)
    .eq('user_id', userId)
    .eq('provider_id', providerId)
    .eq('is_default', true);

  // Add team filter if applicable
  if (teamId) {
    query = query.eq('team_id', teamId);
  } else {
    query = query.is('team_id', null);
  }

  const { data, error } = await query.single();

  if (error && error.code !== 'PGRST116') { // Not found error is okay
    throw new Error(`Failed to fetch default provider credential: ${error.message}`);
  }

  return data || null;
}
```

## Best Practices

### 1. Never Log Secret Values

Never log, print, or expose secret values in logs, console outputs, or error messages:

```typescript
// BAD
console.log(`Using API key: ${apiKey}`);

// GOOD
console.log('API key is being used');
```

### 2. Rotate Secrets Regularly

Implement functionality to rotate secrets on a regular basis:

```typescript
export async function rotateSecret(secretId: string, newValue: string) {
  // Implementation to update a secret with a new value
}
```

### 3. Validate Secret Format

Validate secret format before storing:

```typescript
function validateOpenAIKey(key: string): boolean {
  return /^sk-[a-zA-Z0-9]{48}$/.test(key);
}
```

### 4. Use Environment Variables for System Secrets

System-level secrets should be stored in environment variables:

```typescript
// In your .env file
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5...

// In your code
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
```

### 5. Set Appropriate Expirations

Set expiration dates for temporary secrets:

```typescript
const oneMonthFromNow = new Date();
oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

await supabase
  .from('vault.secrets')
  .insert({
    // ... other fields
    expires_at: oneMonthFromNow.toISOString(),
  });
```

## Security Considerations

### 1. Row-Level Security (RLS)

The vault tables are protected by RLS policies that restrict access to only the owner of the secret or team members with appropriate permissions.

### 2. Encryption at Rest

Secret values are encrypted before being stored in the database using server-side encryption functions.

### 3. Transmission Security

Always use HTTPS for transmitting secrets, and consider using client-side encryption for additional protection.

### 4. Access Auditing

The vault system logs access to secrets, allowing for audit trails:

```typescript
// Update last_used_at when a secret is accessed
await supabase
  .from('vault.secrets')
  .update({ last_used_at: new Date().toISOString() })
  .eq('id', secretId);
```

## Troubleshooting

### Common Issues

1. **"Permission denied" errors**: Check if the user has the correct permissions to access the secret.

2. **Missing secret values**: Ensure that the secret exists and is active.

3. **Expired secrets**: Check the `expires_at` field to see if the secret has expired.

### Debugging

For debugging secret-related issues, use the audit logs:

```typescript
export async function getSecretAccessLogs(secretId: string) {
  // Implementation to fetch audit logs for a specific secret
}
```

Remember that even during debugging, you should never expose the actual secret values. Instead, focus on metadata and error conditions to diagnose issues. 
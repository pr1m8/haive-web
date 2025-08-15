# Comprehensive Guide to Supabase Database Types

This guide provides detailed information on how to use the Supabase database types defined in `src/lib/models/supabase.ts`. It explains the structure of the database schema, how to work with the different types, and best practices for database interactions.

## Table of Contents

- [Introduction](#introduction)
- [Database Schema Overview](#database-schema-overview)
- [Working with Types](#working-with-types)
  - [Tables Type](#tables-type)
  - [TablesInsert Type](#tablesinsert-type)
  - [TablesUpdate Type](#tablesupdate-type)
  - [Enums Type](#enums-type)
- [Schema Sections](#schema-sections)
  - [Agents Schema](#agents-schema)
  - [Audit Schema](#audit-schema)
  - [Components Schema](#components-schema)
  - [Config Schema](#config-schema)
  - [Engines Schema](#engines-schema)
  - [Games Schema](#games-schema)
  - [Models Schema](#models-schema)
  - [Public Schema](#public-schema)
  - [Tools Schema](#tools-schema)
  - [Vault Schema](#vault-schema)
  - [Workflows Schema](#workflows-schema)
- [Common Use Cases](#common-use-cases)
  - [Creating a Supabase Client with Types](#creating-a-supabase-client-with-types)
  - [Working with JSON Fields](#working-with-json-fields)
- [Best Practices](#best-practices)

## Introduction

The `supabase.ts` file defines TypeScript types generated from your Supabase database schema. These types provide type safety when interacting with the database, allowing for better autocomplete, error detection, and code reliability. The types follow a specific structure that mirrors your database design.

## Database Schema Overview

The database is organized into the following schemas:

- **agents**: Contains tables related to agent management, engines, and tools.
- **audit**: Handles logging of system actions and events.
- **components**: Manages components like threads, engines, and state schemas.
- **config**: Stores configuration information for components and environment variables.
- **engines**: Contains engine definitions, tools, and runtime configurations.
- **games**: Manages game-related data including competitions, tournaments, and matches.
- **models**: Handles LLM models, embedding models, and related configurations.
- **public**: Contains general-purpose tables like user profiles, API keys, and teams.
- **tools**: Manages tools, categories, and toolkits.
- **vault**: Handles secure storage of secrets.
- **workflows**: Manages workflow definitions, graphs, and nodes.

## Working with Types

### Tables Type

The `Tables` type is used to access the row type of a table, which represents the shape of data when reading from the database:

```typescript
import { Tables } from 'src/lib/models/supabase';

// For a table in the public schema
type UserProfile = Tables<'profiles'>;
const profile: UserProfile = {
  id: '123',
  avatar_url: 'https://example.com/avatar.png',
  created_at: '2023-10-30T10:00:00Z',
  display_name: 'John Doe',
  updated_at: '2023-10-30T10:00:00Z',
  username: 'johndoe'
};

// For a table in a non-public schema
type Agent = Tables<{ schema: 'agents', }, 'agents'>;
const agent: Agent = {
  id: '123',
  name: 'assistant',
  display_name: 'Assistant',
  type_id: 'type_123',
  // ... other fields
};
```

### TablesInsert Type

The `TablesInsert` type is used when inserting new records, accounting for default values and optional fields:

```typescript
import { TablesInsert } from 'src/lib/models/supabase';

// For a table in the public schema
type ProfileInsert = TablesInsert<'profiles'>;
const newProfile: ProfileInsert = {
  id: '123',
  display_name: 'John Doe',
  username: 'johndoe'
  // created_at and updated_at can be omitted since they are optional or have defaults
};

// For a table in a non-public schema
type AgentInsert = TablesInsert<{ schema: 'agents' }, 'agents'>;
const newAgent: AgentInsert = {
  name: 'assistant',
  display_name: 'Assistant',
  type_id: 'type_123'
  // Other fields can be omitted if they're optional
};
```

### TablesUpdate Type

The `TablesUpdate` type is used when updating existing records, making all fields optional:

```typescript
import { TablesUpdate } from 'src/lib/models/supabase';

// For a table in the public schema
type ProfileUpdate = TablesUpdate<'profiles'>;
const profileUpdate: ProfileUpdate = {
  display_name: 'John Smith',
  // Only fields to update need to be included
};

// For a table in a non-public schema
type AgentUpdate = TablesUpdate<{ schema: 'agents' }, 'agents'>;
const agentUpdate: AgentUpdate = {
  display_name: 'Advanced Assistant',
  description: 'An updated assistant with enhanced capabilities'
};
```

### Enums Type

The `Enums` type is used to access enum values defined in the database:

```typescript
import { Enums } from 'src/lib/models/supabase';

// For enums in a specific schema
type ModelMode = Enums<{ schema: 'agents' }, 'model_mode'>;

// Using enum values
const chatMode: ModelMode = 'chat';
const embeddingMode: ModelMode = 'embedding';
```

## Schema Sections

### Agents Schema

The agents schema manages agent definitions, their connections to engines, and tools.

Example: Fetching an agent with its type and engines:

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* your supabase URL and key */);

async function getAgentWithEngines(agentId: string) {
  const { data: agent, error } = await supabase
    .from('agents.agents')
    .select(`
      *,
      agents.types(*),
      agents.agent_engines(*)
    `)
    .eq('id', agentId)
    .single();
  
  if (error) throw error;
  return agent;
}
```

### Models Schema

The models schema manages LLM and embedding models and their providers.

Example: Fetching LLM models with capabilities and pricing:

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* your supabase URL and key */);

async function getLLMModelsWithDetails() {
  const { data: models, error } = await supabase
    .from('models.llm_models')
    .select(`
      *,
      models.providers(*),
      models.llm_capabilities(*),
      models.llm_pricing(*)
    `);
  
  if (error) throw error;
  return models;
}
```

### Public Schema

The public schema contains general tables like profiles, teams, and API keys.

Example: Creating a new API key:

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database, TablesInsert } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* your supabase URL and key */);

async function createApiKey(userId: string, name: string, apiKey: string) {
  const newKey: TablesInsert<'api_keys'> = {
    user_id: userId,
    name: name,
    api_key: apiKey,
    is_active: true
  };

  const { data, error } = await supabase
    .from('api_keys')
    .insert(newKey)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}
```

## Common Use Cases

### Creating a Supabase Client with Types

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database } from 'src/lib/models/supabase';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a typed client
export const supabase = createClient<Database>(supabaseUrl, supabaseKey);
```

### Working with JSON Fields

The database uses JSON fields in many tables (e.g., `core_configuration` in `agents` table). You can define interfaces for these JSON structures:

```typescript
import { Tables } from 'src/lib/models/supabase';

// Define the structure of the JSON field
interface AgentConfiguration {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt?: string;
}

// Use the interface with the Table type
async function updateAgentConfig(agentId: string, config: AgentConfiguration) {
  const { data, error } = await supabase
    .from('agents.agents')
    .update({ core_configuration: config })
    .eq('id', agentId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}
```

## Best Practices

1. **Use Typed Operations**: Always use the provided types when interacting with the database to catch type-related errors at compile time.

2. **Define Interfaces for JSON Fields**: Create TypeScript interfaces for your JSON fields to ensure type safety and better autocomplete.

3. **Check for Nulls**: Many fields are nullable - always check for null values before accessing properties:

```typescript
const { data } = await supabase.from('profiles').select().single();
// Using optional chaining to safely access potentially null properties
const displayName = data?.display_name ?? 'Unknown';
```

4. **Keep Types Up to Date**: If you modify your database schema, regenerate the types to keep them in sync.

5. **Use RLS Policies**: The types don't enforce Row Level Security (RLS) - make sure to implement proper RLS policies in your Supabase dashboard.

6. **Leverage Relationships**: The types include relationship information - use this for joined queries:

```typescript
// Fetch a team with its members
const { data: team } = await supabase
  .from('teams')
  .select(`
    *,
    team_members(*)
  `)
  .eq('id', teamId)
  .single();
```

By following this guide, you should be able to effectively use the Supabase database types in your application, ensuring type safety and improved developer experience. 
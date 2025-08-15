# Supabase Database Schema Details

This document provides a comprehensive breakdown of each table in the Staidium database, including columns, relationships, and usage examples. It serves as a reference for developers working with the database schema.

## Table of Contents

- [Agents Schema](#agents-schema)
- [Audit Logs Schema](#audit-logs-schema)
- [Components Schema](#components-schema)
- [Config Schema](#config-schema)
- [Engines Schema](#engines-schema)
- [Games Schema](#games-schema)
- [Models Schema](#models-schema)
- [Public Schema](#public-schema)
- [Tools Schema](#tools-schema)
- [Vault Schema](#vault-schema)
- [Workflows Schema](#workflows-schema)

## Agents Schema

The agents schema contains tables related to autonomous agents, their configurations, and connections to various systems.

### agents.agents

Stores the core agent definitions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| name | text | Unique internal name |
| display_name | text | User-friendly display name |
| description | text | Optional description |
| type_id | uuid | Reference to agent type |
| is_active | boolean | Whether the agent is active |
| core_configuration | jsonb | Agent-specific configuration |
| user_id | uuid | Owner user ID |
| metadata | jsonb | Additional metadata |
| avatar_url | text | URL to agent avatar |
| system_prompt_id | uuid | Reference to system prompt |

### agents.types

Defines the various types of agents available.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| name | text | Unique internal name |
| display_name | text | User-friendly display name |
| description | text | Type description |
| configuration_schema | jsonb | Schema for agent configuration |

### agents.agent_engines

Maps agents to their assigned engines.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| agent_id | uuid | Reference to agent |
| engine_id | uuid | Reference to engine |
| is_active | boolean | Whether this connection is active |
| configuration | jsonb | Connection-specific configuration |

## Models Schema

The models schema handles LLM models, embedding models, and their related configurations.

### models.providers

Defines AI service providers.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| name | text | Provider identifier (e.g., 'openai') |
| display_name | text | Human-readable name (e.g., 'OpenAI') |
| description | text | Provider description |
| website_url | text | URL to provider website |
| logo_url | text | URL to provider logo |

### models.llm_models

Stores LLM model definitions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| model_id | text | Model identifier (e.g., 'gpt-4') |
| display_name | text | User-friendly name |
| provider_id | uuid | Reference to provider |
| context_window | integer | Maximum token context length |
| max_output_tokens | integer | Maximum output token limit |
| model_family | text | Model's family/version |
| description | text | Model description |
| release_date | date | Release date |
| deprecated | boolean | Whether model is deprecated |
| is_hidden | boolean | Whether to hide from UI |
| order | integer | Display order in UI |
| type | text | Model type (e.g., 'chat', 'text') |

### models.llm_capabilities

Records capabilities of LLM models.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| model_id | uuid | Reference to LLM model |
| vision | boolean | Whether model supports image input |
| function_calling | boolean | Whether model supports function calling |
| json_mode | boolean | Whether model supports JSON output |
| tools | boolean | Whether model supports tool use |
| streaming | boolean | Whether model supports response streaming |

### models.llm_pricing

Stores pricing information for LLM models.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| model_id | uuid | Reference to LLM model |
| input_price_per_1m_tokens | numeric | Input token cost per million tokens |
| output_price_per_1m_tokens | numeric | Output token cost per million tokens |
| currency | text | Currency code (e.g., 'USD') |
| is_estimate | boolean | Whether pricing is estimated |

### models.embedding_models

Defines embedding model configurations.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| model_id | text | Model identifier |
| display_name | text | User-friendly name |
| provider_id | uuid | Reference to provider |
| dimensions | integer | Vector dimensions |
| max_input_tokens | integer | Max input token limit |
| description | text | Model description |
| is_hidden | boolean | Whether to hide from UI |
| deprecated | boolean | Whether model is deprecated |

## Public Schema

The public schema contains general tables for users, teams, and application-wide settings.

### profiles

Stores user profile information.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier (from auth.users) |
| updated_at | timestamp with time zone | Last update timestamp |
| username | text | Unique username |
| avatar_url | text | URL to user avatar |
| display_name | text | User's display name |
| created_at | timestamp with time zone | Creation timestamp |
| bio | text | User biography |
| github_username | text | GitHub username |

### teams

Manages user teams/organizations.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| name | text | Team name |
| description | text | Team description |
| avatar_url | text | URL to team avatar |
| updated_at | timestamp with time zone | Last update timestamp |
| slug | text | Unique URL-friendly identifier |
| type | team_type | Team type (personal/organization) |
| user_id | uuid | Creator/owner user ID |

### api_keys

Stores API keys for user authentication.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| user_id | uuid | Owner user ID |
| name | text | Key name/description |
| api_key | text | Encrypted API key |
| is_active | boolean | Whether key is active |
| last_used_at | timestamp with time zone | Last usage timestamp |
| expires_at | timestamp with time zone | Expiry timestamp (if any) |
| team_id | uuid | Team ID if team-specific |

## Usage Examples

### Fetching an LLM Model with Capabilities and Pricing

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* supabase URL and key */);

async function getModelDetails(modelId: string) {
  const { data, error } = await supabase
    .from('models.llm_models')
    .select(`
      *,
      models.providers(*),
      models.llm_capabilities!inner(*),
      models.llm_pricing!inner(*)
    `)
    .eq('id', modelId)
    .single();
    
  if (error) throw error;
  return data;
}
```

### Creating a New Agent

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database, TablesInsert } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* supabase URL and key */);

async function createAgent(userId: string, typeId: string, name: string, displayName: string) {
  const newAgent: TablesInsert<{ schema: 'agents' }, 'agents'> = {
    user_id: userId,
    type_id: typeId,
    name: name,
    display_name: displayName,
    is_active: true,
    core_configuration: {
      model: 'gpt-4',
      temperature: 0.7
    }
  };

  const { data, error } = await supabase
    .from('agents.agents')
    .insert(newAgent)
    .select()
    .single();
    
  if (error) throw error;
  return data;
}
```

### Managing User API Keys

```typescript
import { createClient } from '@supabase/supabase-js';
import { Database, TablesInsert } from 'src/lib/models/supabase';

const supabase = createClient<Database>(/* supabase URL and key */);

async function getUserApiKeys(userId: string) {
  const { data, error } = await supabase
    .from('api_keys')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
    
  if (error) throw error;
  return data;
}
```

## Relationships and Foreign Keys

This section documents important relationships between tables:

- `agents.agents.type_id` → `agents.types.id`
- `agents.agent_engines.agent_id` → `agents.agents.id`
- `agents.agent_engines.engine_id` → `engines.engines.id`
- `models.llm_models.provider_id` → `models.providers.id`
- `models.llm_capabilities.model_id` → `models.llm_models.id`
- `models.llm_pricing.model_id` → `models.llm_models.id`
- `api_keys.user_id` → `auth.users.id`
- `api_keys.team_id` → `teams.id`
- `teams.user_id` → `auth.users.id`

## Best Practices

1. **Use Foreign Key Relationships**: When querying related data, leverage the foreign key relationships to join tables.

2. **Handle JSON Fields with TypeScript Interfaces**: Create type definitions for JSON fields like `core_configuration` and `metadata`.

3. **Use Enum Types**: For fields with predefined values (like `teams.type`), use the enum types.

4. **Check for Required Fields**: When inserting data, ensure all required fields are provided.

5. **Keep IDs Consistent**: Use UUIDs consistently for all ID fields.

6. **Timestamp Management**: Let the database handle timestamps when possible; many tables automatically manage `created_at` and `updated_at`. 
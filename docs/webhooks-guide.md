# Webhooks Guide

This guide provides comprehensive information on creating, managing, and using webhooks in the Staidium application.

## Table of Contents

- [Introduction](#introduction)
- [Webhook Database Schema](#webhook-database-schema)
- [Creating Webhooks](#creating-webhooks)
- [Managing Webhooks](#managing-webhooks)
- [Webhook Triggers](#webhook-triggers)
- [Webhook Payloads](#webhook-payloads)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [Examples](#examples)

## Introduction

Webhooks allow external applications to receive notifications when specific events occur in Staidium. These events can include agent runs, model completions, user actions, and more. Webhooks send HTTP POST requests to a specified URL with a JSON payload containing information about the event.

## Webhook Database Schema

Webhooks are stored in the `public.webhooks` table:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key identifier |
| created_at | timestamp with time zone | Creation timestamp |
| updated_at | timestamp with time zone | Last update timestamp |
| user_id | uuid | Owner user ID |
| team_id | uuid | Team ID if team-specific |
| name | text | Webhook name |
| description | text | Optional description |
| url | text | Target URL to send webhook requests |
| events | text[] | Array of event types to trigger webhook |
| headers | jsonb | Custom HTTP headers to include |
| is_active | boolean | Whether the webhook is active |
| secret_key | text | Secret key for signing requests |
| last_triggered_at | timestamp with time zone | Last successful trigger time |
| failures | integer | Count of consecutive failures |
| metadata | jsonb | Additional metadata |

## Creating Webhooks

### Server-Side Function

```typescript
import { createServerClient } from '@supabase/ssr';
import { Database } from 'src/lib/models/supabase';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export async function createWebhook({
  userId,
  name,
  url,
  events = [],
  description = '',
  headers = {},
  teamId = null,
  metadata = {},
}: {
  userId: string;
  name: string;
  url: string;
  events?: string[];
  description?: string;
  headers?: Record<string, string>;
  teamId?: string | null;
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

  // Generate a secure random key for signing
  const secretKey = uuidv4();

  const { data, error } = await supabase
    .from('webhooks')
    .insert({
      user_id: userId,
      team_id: teamId,
      name,
      description,
      url,
      events,
      headers,
      is_active: true,
      secret_key: secretKey,
      failures: 0,
      metadata,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create webhook: ${error.message}`);
  }

  return data;
}
```

### Client-Side Component

```typescript
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, TextArea, Checkbox, Card } from 'src/components/ui';

export default function CreateWebhookForm({ userId, teamId = null }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    url: '',
    events: [],
    headers: {},
  });

  const availableEvents = [
    'agent.run.started',
    'agent.run.completed',
    'agent.run.failed',
    'model.completion.created',
    'user.created',
    'user.updated'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          userId,
          teamId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create webhook');
      }

      router.push('/webhooks');
      router.refresh();
    } catch (error) {
      console.error('Error creating webhook:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label htmlFor="name">Name</label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label htmlFor="description">Description</label>
            <TextArea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="url">Webhook URL</label>
            <Input
              id="url"
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              required
            />
          </div>

          <div>
            <label>Events</label>
            <div className="space-y-2">
              {availableEvents.map((event) => (
                <div key={event} className="flex items-center">
                  <Checkbox
                    id={`event-${event}`}
                    checked={formData.events.includes(event)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          events: [...formData.events, event],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          events: formData.events.filter((e) => e !== event),
                        });
                      }
                    }}
                  />
                  <label htmlFor={`event-${event}`} className="ml-2">
                    {event}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Webhook'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
```

## Managing Webhooks

### Listing Webhooks

```typescript
export async function getUserWebhooks(userId: string, teamId: string | null = null) {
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

  let query = supabase
    .from('webhooks')
    .select('*')
    .eq('user_id', userId);

  if (teamId) {
    query = query.eq('team_id', teamId);
  } else {
    query = query.is('team_id', null);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch webhooks: ${error.message}`);
  }

  return data;
}
```

### Updating a Webhook

```typescript
export async function updateWebhook({
  webhookId,
  userId,
  updates,
}: {
  webhookId: string;
  userId: string;
  updates: Partial<{
    name: string;
    description: string;
    url: string;
    events: string[];
    headers: Record<string, string>;
    is_active: boolean;
    metadata: Record<string, any>;
  }>;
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

  // First, verify the webhook belongs to the user
  const { data: webhook, error: fetchError } = await supabase
    .from('webhooks')
    .select('*')
    .eq('id', webhookId)
    .eq('user_id', userId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to find webhook: ${fetchError.message}`);
  }

  // Update the webhook
  const { data, error } = await supabase
    .from('webhooks')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', webhookId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update webhook: ${error.message}`);
  }

  return data;
}
```

### Testing a Webhook

```typescript
import axios from 'axios';
import crypto from 'crypto';

export async function testWebhook(webhookId: string, userId: string) {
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

  // Fetch the webhook
  const { data: webhook, error: fetchError } = await supabase
    .from('webhooks')
    .select('*')
    .eq('id', webhookId)
    .eq('user_id', userId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to find webhook: ${fetchError.message}`);
  }

  // Create a test payload
  const payload = {
    id: crypto.randomUUID(),
    event: 'webhook.test',
    created_at: new Date().toISOString(),
    data: {
      message: 'This is a test webhook event',
      webhook_id: webhookId,
    },
  };

  // Sign the payload
  const signature = crypto
    .createHmac('sha256', webhook.secret_key)
    .update(JSON.stringify(payload))
    .digest('hex');

  // Prepare headers
  const headers = {
    'Content-Type': 'application/json',
    'X-Staidium-Signature': signature,
    'X-Staidium-Event': 'webhook.test',
    ...webhook.headers,
  };

  try {
    // Send the webhook
    const response = await axios.post(webhook.url, payload, {
      headers,
      timeout: 5000, // 5 second timeout
    });

    // Update last triggered time if successful
    if (response.status >= 200 && response.status < 300) {
      await supabase
        .from('webhooks')
        .update({
          last_triggered_at: new Date().toISOString(),
          failures: 0,
        })
        .eq('id', webhookId);

      return {
        success: true,
        status: response.status,
        message: 'Webhook delivered successfully',
      };
    } else {
      throw new Error(`Webhook delivery failed with status: ${response.status}`);
    }
  } catch (error) {
    // Increment failure count
    await supabase
      .from('webhooks')
      .update({
        failures: webhook.failures + 1,
      })
      .eq('id', webhookId);

    return {
      success: false,
      status: error.response?.status || 500,
      message: `Webhook delivery failed: ${error.message}`,
    };
  }
}
```

## Webhook Triggers

Webhooks are triggered by the Staidium backend when specific events occur. The triggering mechanism is implemented as a server-side function that runs in response to database events or application actions.

### Example Trigger Implementation

```typescript
import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import crypto from 'crypto';
import { Database } from 'src/lib/models/supabase';

// Initialize Supabase client with service role key
const supabase = createClient<Database>(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function triggerWebhooks(event: string, payload: any) {
  // Find all active webhooks that should receive this event
  const { data: webhooks, error } = await supabase
    .from('webhooks')
    .select('*')
    .eq('is_active', true)
    .contains('events', [event]);

  if (error) {
    console.error('Failed to fetch webhooks:', error);
    return;
  }

  // Add event metadata
  const eventPayload = {
    id: crypto.randomUUID(),
    event,
    created_at: new Date().toISOString(),
    data: payload,
  };

  // Send webhook requests in parallel
  const deliveryPromises = webhooks.map(async (webhook) => {
    // Sign the payload
    const signature = crypto
      .createHmac('sha256', webhook.secret_key)
      .update(JSON.stringify(eventPayload))
      .digest('hex');

    // Prepare headers
    const headers = {
      'Content-Type': 'application/json',
      'X-Staidium-Signature': signature,
      'X-Staidium-Event': event,
      ...webhook.headers,
    };

    try {
      // Send the webhook
      const response = await axios.post(webhook.url, eventPayload, {
        headers,
        timeout: 5000, // 5 second timeout
      });

      // Update last triggered time if successful
      if (response.status >= 200 && response.status < 300) {
        await supabase
          .from('webhooks')
          .update({
            last_triggered_at: new Date().toISOString(),
            failures: 0,
          })
          .eq('id', webhook.id);

        return { webhook, success: true };
      } else {
        throw new Error(`Webhook delivery failed with status: ${response.status}`);
      }
    } catch (error) {
      // Increment failure count
      await supabase
        .from('webhooks')
        .update({
          failures: webhook.failures + 1,
        })
        .eq('id', webhook.id);

      console.error(`Failed to deliver webhook ${webhook.id}:`, error);
      return { webhook, success: false, error };
    }
  });

  // Wait for all deliveries to complete
  return Promise.allSettled(deliveryPromises);
}
```

## Webhook Payloads

Webhook payloads follow a consistent structure:

```json
{
  "id": "uuid-v4-identifier",
  "event": "event.name",
  "created_at": "2023-11-15T20:10:30Z",
  "data": {
    // Event-specific data fields
  }
}
```

### Event-Specific Payloads

#### Agent Run Started

```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "event": "agent.run.started",
  "created_at": "2023-11-15T20:10:30Z",
  "data": {
    "run_id": "6d0cdf5b-92af-4397-8951-9eb4e0206a7b",
    "agent_id": "9f8b0c3e-6a1d-49f3-8d6c-d8f2f88e3fc1",
    "user_id": "2e4b7a8c-1f2e-4d3b-9c6a-7d8e9f0b1c2d",
    "input": {
      "prompt": "Analyze the market trends for AI in 2023"
    },
    "started_at": "2023-11-15T20:10:29Z"
  }
}
```

#### Model Completion Created

```json
{
  "id": "a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d",
  "event": "model.completion.created",
  "created_at": "2023-11-15T20:12:45Z",
  "data": {
    "completion_id": "5f6e7d8c-9b0a-1e2d-3f4c-5a6b7c8d9e0f",
    "model_id": "anthropic.claude-3-opus-20240229",
    "user_id": "2e4b7a8c-1f2e-4d3b-9c6a-7d8e9f0b1c2d",
    "tokens": {
      "prompt": 120,
      "completion": 450,
      "total": 570
    },
    "created_at": "2023-11-15T20:12:44Z",
    "latency_ms": 2345
  }
}
```

## Security Considerations

### 1. Signature Verification

Webhook receivers should verify the signature to ensure the request came from Staidium:

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(body, signature, secretKey) {
  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(typeof body === 'string' ? body : JSON.stringify(body))
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// Express middleware example
function webhookMiddleware(req, res, next) {
  const signature = req.headers['x-staidium-signature'];
  const body = req.body;
  const secretKey = process.env.WEBHOOK_SECRET_KEY;
  
  if (!signature) {
    return res.status(401).json({ error: 'Missing signature header' });
  }
  
  if (!verifyWebhookSignature(body, signature, secretKey)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  next();
}
```

### 2. HTTPS Only

Always use HTTPS URLs for webhooks to ensure data is encrypted in transit.

### 3. IP Whitelisting

Consider implementing IP whitelisting to only accept webhook requests from Staidium's known IP ranges.

## Troubleshooting

### Common Issues

1. **Webhook not triggering**: Check that the webhook is active and subscribed to the correct events.

2. **Signature verification failures**: Ensure you're using the correct secret key and that the request body hasn't been modified.

3. **Timeouts**: Make sure your webhook endpoint responds quickly (under 5 seconds).

### Viewing Webhook Logs

```typescript
export async function getWebhookLogs(webhookId: string, limit = 100) {
  const { data, error } = await supabase
    .from('webhook_logs')
    .select('*')
    .eq('webhook_id', webhookId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch webhook logs: ${error.message}`);
  }

  return data;
}
```

## Examples

### Example Webhook Receiver (Node.js/Express)

```javascript
const express = require('express');
const crypto = require('crypto');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

app.post('/webhook', (req, res) => {
  // Verify signature
  const signature = req.headers['x-staidium-signature'];
  const event = req.headers['x-staidium-event'];
  
  if (!signature) {
    return res.status(401).json({ error: 'Missing signature header' });
  }
  
  const expectedSignature = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(JSON.stringify(req.body))
    .digest('hex');
  
  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Process the webhook based on event type
  console.log(`Received webhook event: ${event}`);
  console.log('Payload:', req.body);
  
  // Process different event types
  switch (event) {
    case 'agent.run.completed':
      // Handle agent run completion
      break;
    case 'model.completion.created':
      // Handle model completion
      break;
    default:
      console.log(`Unhandled event type: ${event}`);
  }
  
  // Respond with 200 OK
  res.status(200).json({ received: true });
});

app.listen(3000, () => {
  console.log('Webhook receiver listening on port 3000');
});
```

### Example Webhook Integration with Slack

```typescript
import axios from 'axios';

export async function sendToSlack(webhookUrl: string, event: string, data: any) {
  // Format the message based on event type
  let message = {
    text: `Received event: ${event}`,
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `Staidium Event: ${event}`,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `Received at: ${new Date().toISOString()}`,
        },
      },
    ],
  };

  // Add event-specific blocks
  switch (event) {
    case 'agent.run.completed':
      message.blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Agent Run Completed*\nAgent: ${data.agent_id}\nRun ID: ${data.run_id}\nUser: ${data.user_id}`,
        },
      });
      break;
    case 'model.completion.created':
      message.blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Model Completion*\nModel: ${data.model_id}\nTokens: ${data.tokens.total}\nLatency: ${data.latency_ms}ms`,
        },
      });
      break;
  }

  // Send to Slack
  try {
    await axios.post(webhookUrl, message);
    return { success: true };
  } catch (error) {
    console.error('Failed to send to Slack:', error);
    return { success: false, error };
  }
}
``` 
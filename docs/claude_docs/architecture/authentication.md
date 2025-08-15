# Authentication & Authorization

## Overview

Staidium uses Supabase Auth for authentication and authorization, providing a secure, scalable solution with built-in features like JWT tokens, session management, and Row-Level Security (RLS).

## Authentication Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Client    │────▶│  Supabase    │────▶│    Database     │
│  (Browser)  │◀────│    Auth      │◀────│  (PostgreSQL)   │
└─────────────┘     └──────────────┘     └─────────────────┘
       │                    │                      │
       │                    │                      │
       ▼                    ▼                      ▼
   Cookies/Storage      JWT Token            User Record
```

## Implementation Details

### 1. Route Protection

#### Protected Layout (`src/app/(protected)/layout.tsx`)

```typescript
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen bg-background">
      <CleanSidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
```

#### Public Layout (`src/app/(auth)/layout.tsx`)

Public routes that don't require authentication:
- `/login`
- `/signup`
- `/forgot-password`

### 2. Supabase Client Configuration

#### Browser Client (`src/utils/supabase/client.ts`)

```typescript
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

#### Server Client (`src/utils/supabase/server.ts`)

```typescript
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options });
        },
      },
    }
  );
}
```

### 3. Authentication Pages

#### Login Page (`src/app/(auth)/login/page.tsx`)

Features:
- Email/password login
- OAuth provider support
- Remember me functionality
- Password reset link
- Signup redirect

#### Signup Page (`src/app/(auth)/signup/page.tsx`)

Features:
- User registration
- Email verification
- Terms of service acceptance
- OAuth signup options

#### Password Reset (`src/app/(auth)/forgot-password/page.tsx`)

Features:
- Email-based password reset
- Secure token generation
- Expiration handling

### 4. API Route Protection

All API routes should verify authentication:

```typescript
export async function POST(request: Request) {
  const supabase = createClient();
  
  // Verify authentication
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  // Get user details
  const { data: { user } } = await supabase.auth.getUser();
  
  // Proceed with authenticated request
  // ...
}
```

## Authorization Patterns

### 1. Row-Level Security (RLS)

Database-level security policies ensure users can only access their own data:

```sql
-- Example: Users can only see their own chat threads
CREATE POLICY "Users can view own threads" ON chat_threads
  FOR SELECT
  USING (auth.uid() = user_id OR visibility = 'public');

-- Example: Users can only create threads for themselves
CREATE POLICY "Users can create own threads" ON chat_threads
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### 2. Team-Based Access

For team features, authorization checks team membership:

```typescript
// Check if user belongs to team
const { data: teamMember } = await supabase
  .from('team_members')
  .select('*')
  .eq('user_id', user.id)
  .eq('team_id', teamId)
  .single();

if (!teamMember) {
  return new Response('Forbidden', { status: 403 });
}
```

### 3. API Key Authorization

For API access, users can generate API keys:

```typescript
// Verify API key
const apiKey = request.headers.get('X-API-Key');

if (apiKey) {
  const { data: keyData } = await supabase
    .from('api_keys')
    .select('*')
    .eq('key', apiKey)
    .eq('is_active', true)
    .single();
    
  if (!keyData) {
    return new Response('Invalid API key', { status: 401 });
  }
}
```

## User Management

### 1. User Profile

User profiles are stored in the `profiles` table:

```typescript
interface Profile {
  id: string;              // UUID, matches auth.users.id
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}
```

### 2. Session Management

Sessions are managed by Supabase with automatic refresh:

```typescript
// Get current session
const { data: { session } } = await supabase.auth.getSession();

// Listen for auth changes
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    console.log('User signed in');
  } else if (event === 'SIGNED_OUT') {
    console.log('User signed out');
  }
});
```

### 3. OAuth Integration

Support for multiple OAuth providers:

```typescript
// Sign in with OAuth provider
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google', // or 'github', 'azure', etc.
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
  },
});
```

## Security Best Practices

### 1. Environment Variables

Never expose sensitive keys:

```env
# Public (safe to expose)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Private (server-only)
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 2. HTTPS Only

Always use HTTPS in production:
- Secure cookie transmission
- Encrypted authentication tokens
- Protected API communications

### 3. Session Security

- Short-lived access tokens (1 hour default)
- Secure, httpOnly cookies
- Automatic token refresh
- CSRF protection

### 4. Input Validation

Always validate user input:

```typescript
import { z } from 'zod';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Validate before processing
const validatedData = LoginSchema.parse(requestBody);
```

## Common Authentication Patterns

### 1. Protected API Calls

```typescript
// In a client component
const supabase = createClient();

async function fetchProtectedData() {
  const { data, error } = await supabase
    .from('protected_table')
    .select('*');
    
  if (error) {
    if (error.code === 'PGRST301') {
      // User not authenticated
      router.push('/login');
    }
  }
  
  return data;
}
```

### 2. Conditional Rendering

```typescript
export function ProtectedComponent() {
  const [user, setUser] = useState<User | null>(null);
  
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    
    getUser();
  }, []);
  
  if (!user) {
    return <div>Please log in to continue</div>;
  }
  
  return <div>Welcome, {user.email}!</div>;
}
```

### 3. Role-Based Access

```typescript
// Check user role
const { data: profile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single();

if (profile?.role !== 'admin') {
  return new Response('Forbidden', { status: 403 });
}
```

## Troubleshooting

### Common Issues

1. **"User not authenticated" errors**
   - Check if session exists
   - Verify cookie settings
   - Ensure RLS policies are correct

2. **OAuth redirect issues**
   - Verify redirect URLs in Supabase dashboard
   - Check OAuth provider configuration
   - Ensure proper callback handling

3. **Session expiration**
   - Implement proper refresh token handling
   - Handle auth state changes
   - Provide clear re-authentication flow

### Debug Authentication

```typescript
// Debug helper
async function debugAuth() {
  const supabase = createClient();
  
  const { data: { session } } = await supabase.auth.getSession();
  console.log('Session:', session);
  
  const { data: { user } } = await supabase.auth.getUser();
  console.log('User:', user);
  
  if (session) {
    console.log('Token expires at:', new Date(session.expires_at * 1000));
  }
}
```

## Future Enhancements

1. **Multi-Factor Authentication (MFA)**
2. **Single Sign-On (SSO) for enterprise**
3. **Biometric authentication support**
4. **Enhanced session management**
5. **Audit logging for security events**
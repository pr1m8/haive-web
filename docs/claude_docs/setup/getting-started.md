# Getting Started Guide

This guide will help you set up the Staidium web application for local development.

## Prerequisites

- **Node.js** (v18.17 or higher)
- **npm** or **yarn** package manager
- **Git** for version control
- **Supabase account** (for database)
- **AI Provider API keys** (optional, for AI features)

## Initial Setup

### 1. Clone the Repository

```bash
git clone [repository-url]
cd staidium3
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Haive Backend (optional)
HAIVE_API_URL=https://api.haive.app
HAIVE_API_KEY=your_haive_api_key

# AI Provider Keys (optional)
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key

# Application Settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### 4. Database Setup

#### Option A: Use Existing Supabase Project
1. Go to your Supabase dashboard
2. Copy the project URL and anon key
3. Add them to your `.env.local` file

#### Option B: Create New Supabase Project
1. Create a new project at [supabase.com](https://supabase.com)
2. Run the database migrations:

```bash
# Using Supabase CLI
supabase db push

# Or manually run migrations in supabase/migrations/
```

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Project Structure Overview

```
staidium3/
├── src/
│   ├── app/              # Next.js pages and API routes
│   │   ├── (auth)/       # Public auth pages
│   │   ├── (protected)/  # Protected app pages
│   │   └── api/          # API endpoints
│   ├── components/       # React components
│   ├── lib/              # Core services
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
├── public/               # Static assets
├── docs/                 # Documentation
└── supabase/            # Database files
```

## Key Development Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Run production build
npm run start

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

## Initial Configuration

### 1. Create Your First User

1. Navigate to [http://localhost:3000/signup](http://localhost:3000/signup)
2. Create a new account
3. Verify your email (check Supabase Auth settings)

### 2. Configure AI Models (Optional)

If you have AI provider API keys:

1. Log in to the application
2. Navigate to Settings → API Keys
3. Add your API keys for desired providers

### 3. Test the Chat Feature

1. Navigate to Chat
2. Create a new thread
3. Send a test message
4. If no AI keys configured, you'll see mock responses in development

## Common Development Tasks

### Adding a New Page

1. Create a new folder in `src/app/(protected)/`
2. Add a `page.tsx` file:

```typescript
export default function NewPage() {
  return (
    <div>
      <h1>New Page</h1>
    </div>
  );
}
```

### Creating a New Component

1. Add component to `src/components/`
2. Follow the existing component patterns:

```typescript
interface ComponentProps {
  // Define props
}

export function MyComponent({ ...props }: ComponentProps) {
  return <div>Component</div>;
}
```

### Adding an API Endpoint

1. Create a new file in `src/app/api/`
2. Implement the HTTP methods:

```typescript
import { createClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  const supabase = createClient();
  // Implementation
  return Response.json({ data });
}
```

## Troubleshooting

### Common Issues

1. **Supabase Connection Error**
   - Verify your Supabase URL and keys
   - Check if the project is active
   - Ensure RLS policies are configured

2. **Build Errors**
   - Run `npm install` to ensure all dependencies
   - Check for TypeScript errors: `npm run type-check`
   - Clear Next.js cache: `rm -rf .next`

3. **Authentication Issues**
   - Verify Supabase Auth settings
   - Check email confirmation requirements
   - Review RLS policies for user tables

### Development Tips

1. **Use Development Mode Features**
   - Mock responses available without AI keys
   - Detailed error messages
   - Hot module reloading

2. **Database Development**
   - Use Supabase Studio for database inspection
   - Test RLS policies in SQL editor
   - Monitor real-time subscriptions

3. **Performance Monitoring**
   - Use Next.js dev tools
   - Monitor API response times
   - Check bundle sizes with `npm run analyze`

## Next Steps

1. Explore the [Architecture Overview](../architecture/overview.md)
2. Review the [API Documentation](../api/README.md)
3. Check out the [Component Library](../components/README.md)
4. Read about [Feature Implementation](../features/README.md)

## Getting Help

- Check existing documentation in `/docs`
- Review code comments and TypeScript types
- Explore the example implementations
- Consult the tech stack documentation:
  - [Next.js Documentation](https://nextjs.org/docs)
  - [Supabase Documentation](https://supabase.com/docs)
  - [Tailwind CSS](https://tailwindcss.com/docs)
  - [shadcn/ui](https://ui.shadcn.com)
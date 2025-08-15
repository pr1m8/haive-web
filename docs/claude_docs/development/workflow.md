# Development Workflow Guide

This guide outlines the development workflow, best practices, and procedures for working on the Staidium project.

## Development Environment Setup

### Prerequisites
- Node.js 18.17+ 
- npm or yarn
- Git
- VS Code (recommended) or preferred IDE
- Supabase CLI (optional but recommended)

### Initial Setup

1. **Clone and Install**
```bash
git clone [repository-url]
cd staidium3
npm install
```

2. **Environment Variables**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

3. **Database Setup**
```bash
# Option 1: Use Supabase CLI
supabase start  # Starts local Supabase
supabase db push  # Apply migrations

# Option 2: Use cloud Supabase
# Configure .env.local with cloud credentials
```

4. **Start Development**
```bash
npm run dev
# Visit http://localhost:3000
```

## Git Workflow

### Branch Strategy

We follow a modified Git Flow:

```
master (production)
  ├── develop (staging)
  │   ├── feature/feature-name
  │   ├── fix/bug-description
  │   └── chore/task-description
  └── hotfix/critical-fix
```

### Branch Naming Conventions

- `feature/` - New features or enhancements
- `fix/` - Bug fixes
- `chore/` - Maintenance tasks, refactoring
- `docs/` - Documentation updates
- `test/` - Test additions or fixes
- `hotfix/` - Critical production fixes

### Commit Messages

Follow conventional commits:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Maintenance tasks

Examples:
```bash
feat(chat): add message threading support
fix(auth): resolve login redirect issue
docs(api): update endpoint documentation
```

### Pull Request Process

1. **Create Feature Branch**
```bash
git checkout -b feature/new-feature
```

2. **Make Changes**
```bash
# Make your changes
git add .
git commit -m "feat(scope): description"
```

3. **Push and Create PR**
```bash
git push origin feature/new-feature
# Create PR on GitHub/GitLab
```

4. **PR Requirements**
- Descriptive title and description
- Link to related issues
- Screenshots for UI changes
- Test evidence
- Documentation updates

## Code Style Guidelines

### TypeScript

1. **Type Everything**
```typescript
// ✅ Good
interface UserProps {
  name: string;
  age: number;
  onUpdate: (user: User) => void;
}

// ❌ Bad
const user: any = { name: 'John' };
```

2. **Use Proper Types**
```typescript
// ✅ Good
const [user, setUser] = useState<User | null>(null);

// ❌ Bad
const [user, setUser] = useState(null);
```

3. **Avoid Type Assertions**
```typescript
// ✅ Good
if (isUser(data)) {
  console.log(data.name);
}

// ❌ Bad
console.log((data as User).name);
```

### React Patterns

1. **Functional Components**
```typescript
// ✅ Good
export function Component({ prop }: Props) {
  return <div>{prop}</div>;
}

// ❌ Avoid class components
```

2. **Custom Hooks**
```typescript
// ✅ Good - Extract logic to hooks
function useUserData(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  // ... logic
  return { user, loading, error };
}
```

3. **Component Organization**
```typescript
// Recommended order
function Component() {
  // 1. State declarations
  const [state, setState] = useState();
  
  // 2. Refs
  const ref = useRef();
  
  // 3. Context/Redux
  const context = useContext();
  
  // 4. Effects
  useEffect(() => {}, []);
  
  // 5. Callbacks/Handlers
  const handleClick = () => {};
  
  // 6. Render helpers
  const renderItem = () => {};
  
  // 7. Main render
  return <div>...</div>;
}
```

### File Organization

```
src/
├── app/              # Next.js pages
│   ├── (auth)/      # Route groups
│   └── api/         # API routes
├── components/       # Reusable components
│   ├── ui/          # Base UI components
│   └── features/    # Feature components
├── lib/             # Business logic
│   ├── services/    # API services
│   └── utils/       # Utilities
├── hooks/           # Custom hooks
├── types/           # TypeScript types
└── utils/           # Helper functions
```

## Testing Strategy

### Test Types

1. **Unit Tests** - Individual functions/components
2. **Integration Tests** - Component interactions
3. **E2E Tests** - Full user flows
4. **Visual Tests** - UI regression

### Writing Tests

```typescript
// Component test
import { render, screen } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click</Button>);
    
    fireEvent.click(screen.getByText('Click'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

### Test Commands

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test
npm test button.test.tsx

# Run in watch mode
npm run test:watch
```

## Database Development

### Migration Workflow

1. **Create Migration**
```bash
supabase migration new add_user_preferences
```

2. **Write Migration**
```sql
-- supabase/migrations/[timestamp]_add_user_preferences.sql
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  theme TEXT DEFAULT 'light',
  -- ...
);
```

3. **Test Migration**
```bash
# Test locally
supabase db reset

# Apply to staging
supabase db push --db-url $STAGING_DB_URL
```

### Database Best Practices

1. **Always use RLS**
2. **Create appropriate indexes**
3. **Document schema changes**
4. **Test migrations thoroughly**
5. **Backup before major changes**

## API Development

### Creating New Endpoints

1. **Create Route File**
```typescript
// app/api/users/route.ts
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const supabase = createClient();
  
  // Verify auth
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Implementation
  const { data, error } = await supabase
    .from('users')
    .select('*');
    
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ data });
}
```

2. **Add Validation**
```typescript
import { z } from 'zod';

const CreateUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

export async function POST(request: Request) {
  const body = await request.json();
  
  // Validate
  const result = CreateUserSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  
  // Process validated data
}
```

## Performance Optimization

### Frontend Optimization

1. **Code Splitting**
```typescript
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />,
});
```

2. **Image Optimization**
```typescript
import Image from 'next/image';

<Image
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
  loading="lazy"
/>
```

3. **Memoization**
```typescript
const MemoizedComponent = memo(ExpensiveComponent);

const cachedValue = useMemo(() => 
  expensiveCalculation(data), [data]
);
```

### Backend Optimization

1. **Database Queries**
```typescript
// ✅ Good - Single query with relations
const { data } = await supabase
  .from('threads')
  .select(`
    *,
    messages (
      id,
      content,
      created_at
    )
  `)
  .eq('user_id', userId);

// ❌ Bad - N+1 queries
const threads = await getThreads();
for (const thread of threads) {
  const messages = await getMessages(thread.id);
}
```

2. **Caching**
```typescript
// Implement caching for expensive operations
const cached = await cache.get(key);
if (cached) return cached;

const result = await expensiveOperation();
await cache.set(key, result, { ttl: 3600 });
return result;
```

## Debugging

### Debug Tools

1. **React DevTools** - Component inspection
2. **Network Tab** - API debugging
3. **Console Logging** - Strategic logging
4. **Supabase Studio** - Database inspection

### Common Issues

1. **Authentication Errors**
```typescript
// Debug auth issues
console.log('Session:', await supabase.auth.getSession());
console.log('User:', await supabase.auth.getUser());
```

2. **TypeScript Errors**
```bash
# Check types
npm run type-check

# Generate types
npm run generate-types
```

3. **Build Errors**
```bash
# Clean build
rm -rf .next
npm run build
```

## Deployment Process

### Pre-deployment Checklist

- [ ] All tests passing
- [ ] TypeScript errors resolved
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] Performance optimized
- [ ] Security reviewed

### Deployment Steps

1. **Build Locally**
```bash
npm run build
npm run start  # Test production build
```

2. **Deploy to Staging**
```bash
git push origin develop
# Automated deployment to staging
```

3. **Production Deployment**
```bash
# Create release PR
git checkout -b release/v1.2.0
# Update version, changelog
git push origin release/v1.2.0

# After approval and merge
git tag v1.2.0
git push origin v1.2.0
```

## Monitoring & Maintenance

### Monitoring Tools

1. **Application Monitoring**
   - Error tracking (Sentry)
   - Performance monitoring
   - User analytics

2. **Database Monitoring**
   - Query performance
   - Storage usage
   - Connection pools

3. **API Monitoring**
   - Response times
   - Error rates
   - Usage patterns

### Regular Maintenance

Weekly:
- Review error logs
- Check performance metrics
- Update dependencies

Monthly:
- Database optimization
- Security updates
- Documentation review

## Getting Help

### Resources

1. **Internal Documentation** - `/docs`
2. **Tech Stack Docs**
   - [Next.js](https://nextjs.org/docs)
   - [Supabase](https://supabase.com/docs)
   - [Tailwind](https://tailwindcss.com/docs)
3. **Team Communication**
   - Slack channels
   - Code reviews
   - Pair programming

### Troubleshooting Process

1. Check existing documentation
2. Search codebase for examples
3. Review related PRs/issues
4. Ask team members
5. Create detailed issue if unresolved
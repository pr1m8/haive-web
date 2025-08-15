# Component Library Documentation

This document provides an overview of the component library used in the Staidium application.

## Component Organization

```
src/components/
├── ui/                 # Base UI components (shadcn/ui)
├── chat/              # Chat-specific components
├── dashboard/         # Dashboard components
├── models/            # Model-related components
├── profile/           # Profile components
├── simulations/       # Simulation components
├── llm-models/        # LLM model components
└── [shared]/          # Shared/common components
```

## UI Component Library (shadcn/ui)

The application uses shadcn/ui as the base component library, providing:

### Core Components

| Component | Purpose | Location |
|-----------|---------|----------|
| **Button** | Interactive buttons with variants | `ui/button.tsx` |
| **Card** | Content containers | `ui/card.tsx` |
| **Dialog** | Modal dialogs | `ui/dialog.tsx` |
| **Input** | Form inputs | `ui/input.tsx` |
| **Select** | Dropdown selections | `ui/select.tsx` |
| **Tabs** | Tabbed interfaces | `ui/tabs.tsx` |
| **Toast** | Notification system | `ui/toast.tsx` |
| **Avatar** | User avatars | `ui/avatar.tsx` |
| **Badge** | Status indicators | `ui/badge.tsx` |
| **Command** | Command palette | `ui/command.tsx` |

### Component Patterns

All UI components follow consistent patterns:

```typescript
// Example component structure
interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
  variant?: 'default' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  // ... specific props
}

export function Component({ 
  className, 
  children, 
  ...props 
}: ComponentProps) {
  return (
    <div className={cn('base-classes', className)} {...props}>
      {children}
    </div>
  );
}
```

## Feature Components

### Chat Components (`/components/chat/`)

| Component | Purpose | Key Features |
|-----------|---------|--------------|
| **ChatInterface** | Main chat UI | Message display, input, streaming |
| **MessageList** | Message display | Virtualization, auto-scroll |
| **MessageInput** | User input | Markdown, file upload, shortcuts |
| **MessageActions** | Message tools | Copy, vote, regenerate |
| **ThreadList** | Thread browser | Search, filter, pagination |
| **ThreadCard** | Thread preview | Title, preview, metadata |
| **ModelSelector** | Model picker | Pricing, capabilities, search |

### Dashboard Components (`/components/dashboard/`)

| Component | Purpose | Key Features |
|-----------|---------|--------------|
| **StatsCard** | Metric display | Icon, value, change indicator |
| **ActivityFeed** | Recent activity | Timeline, filtering |
| **UsageChart** | Usage graphs | Recharts integration |
| **QuickActions** | Action shortcuts | Grid layout, icons |

### Model Components (`/components/models/`)

| Component | Purpose | Key Features |
|-----------|---------|--------------|
| **ModelCard** | Model info card | Provider, pricing, capabilities |
| **ModelGrid** | Model browser | Filter, sort, search |
| **ModelComparison** | Compare models | Side-by-side view |
| **ModelFilters** | Filter controls | Provider, price, features |

## Shared Components

### Layout Components

1. **CleanSidebar** (`/components/clean-sidebar.tsx`)
   - Main navigation
   - User profile
   - Theme switcher
   - Collapsible sections

2. **TopNav** (`/components/top-nav.tsx`)
   - Page header
   - Breadcrumbs
   - Actions

3. **PageContainer** (`/components/page-container.tsx`)
   - Consistent page wrapper
   - Responsive padding
   - Max-width container

### Form Components

1. **FormField** - Consistent form field wrapper
2. **FormLabel** - Accessible labels
3. **FormMessage** - Error/help text
4. **FormDescription** - Field descriptions

### Data Display

1. **DataTable** - Sortable, filterable tables
2. **EmptyState** - No data placeholders
3. **LoadingState** - Loading indicators
4. **ErrorBoundary** - Error handling

## Component Guidelines

### 1. Naming Conventions

```typescript
// Component files: PascalCase
ChatInterface.tsx
ModelSelector.tsx

// Component exports: PascalCase
export function ChatInterface() {}

// Props interfaces: ComponentNameProps
interface ChatInterfaceProps {}

// Hooks: camelCase with 'use' prefix
useChat()
useTheme()
```

### 2. File Structure

```typescript
// Typical component file structure
import { dependencies } from 'packages';
import { localImports } from '@/lib';
import { Component } from '@/components/ui';

interface ComponentProps {
  // Props definition
}

export function Component({ ...props }: ComponentProps) {
  // Hooks
  const [state, setState] = useState();
  
  // Effects
  useEffect(() => {
    // Side effects
  }, []);
  
  // Handlers
  const handleAction = () => {
    // Handler logic
  };
  
  // Render
  return (
    <div>
      {/* Component JSX */}
    </div>
  );
}
```

### 3. Styling Guidelines

```typescript
// Use Tailwind CSS classes
<div className="flex items-center space-x-2">

// Use cn() helper for conditional classes
<div className={cn(
  "base-classes",
  variant === "primary" && "primary-classes",
  className
)}>

// Avoid inline styles except for dynamic values
<div style={{ width: `${progress}%` }}>
```

### 4. Accessibility

All components should be accessible:

```typescript
// Proper ARIA labels
<button aria-label="Close dialog">

// Keyboard navigation
<div role="button" tabIndex={0} onKeyDown={handleKeyDown}>

// Screen reader text
<span className="sr-only">Loading...</span>
```

### 5. Type Safety

Always use TypeScript:

```typescript
// Define all props
interface Props {
  title: string;
  onClose: () => void;
  children?: React.ReactNode;
}

// Type event handlers
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  // Handle click
};

// Type state
const [items, setItems] = useState<Item[]>([]);
```

## Component Composition

### 1. Compound Components

```typescript
// Parent component exports child components
export function Card({ children }: CardProps) {
  return <div className="card">{children}</div>;
}

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

// Usage
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
  <Card.Footer>Actions</Card.Footer>
</Card>
```

### 2. Render Props

```typescript
interface RenderPropComponent {
  render: (data: Data) => React.ReactNode;
}

function DataProvider({ render }: RenderPropComponent) {
  const data = useData();
  return <>{render(data)}</>;
}
```

### 3. Higher-Order Components

```typescript
function withAuth<P extends object>(
  Component: React.ComponentType<P>
) {
  return function AuthenticatedComponent(props: P) {
    const { user } = useAuth();
    
    if (!user) {
      return <LoginPrompt />;
    }
    
    return <Component {...props} />;
  };
}
```

## Performance Guidelines

### 1. Memoization

```typescript
// Memoize expensive computations
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(props);
}, [props]);

// Memoize components
export const MemoizedComponent = React.memo(Component);

// Memoize callbacks
const handleClick = useCallback(() => {
  // Handle click
}, [dependencies]);
```

### 2. Code Splitting

```typescript
// Lazy load heavy components
const HeavyComponent = lazy(() => import('./HeavyComponent'));

// Use Suspense
<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### 3. Virtualization

For long lists, use virtualization:

```typescript
import { VirtualList } from '@tanstack/react-virtual';

function LongList({ items }: { items: Item[] }) {
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });
  
  // Render only visible items
}
```

## Testing Components

### 1. Unit Tests

```typescript
import { render, screen } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});
```

### 2. Integration Tests

```typescript
import { render, fireEvent } from '@testing-library/react';

it('handles user interaction', async () => {
  const handleClick = jest.fn();
  render(<Button onClick={handleClick}>Click</Button>);
  
  fireEvent.click(screen.getByText('Click'));
  expect(handleClick).toHaveBeenCalled();
});
```

## Component Documentation

Each component should have:

1. **JSDoc comments**
```typescript
/**
 * Button component with multiple variants
 * @param variant - Visual style variant
 * @param size - Button size
 * @param disabled - Whether button is disabled
 */
```

2. **Storybook stories** (if applicable)
3. **README** for complex components
4. **Usage examples** in comments

## Best Practices Summary

1. **Keep components small and focused**
2. **Use composition over inheritance**
3. **Make components reusable**
4. **Ensure accessibility**
5. **Optimize for performance**
6. **Write comprehensive tests**
7. **Document thoroughly**
8. **Follow consistent patterns**
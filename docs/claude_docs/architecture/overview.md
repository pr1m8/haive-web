# Architecture Overview

## System Architecture

Staidium is built as a modern web application using Next.js App Router with a Supabase backend. The architecture follows a client-server model with real-time capabilities.

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Next.js    │  │   React      │  │   TypeScript     │  │
│  │  App Router │  │  Components  │  │   Type Safety    │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
│                                                              │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Tailwind CSS│  │  shadcn/ui   │  │   Responsive     │  │
│  │   Styling   │  │  Components  │  │     Design       │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ HTTPS/WebSocket
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                      API Layer                               │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  REST APIs  │  │   Streaming  │  │   Rate Limiting  │  │
│  │  Endpoints  │  │   Responses  │  │   & Validation   │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                    Backend Services                          │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Supabase   │  │ Haive Backend│  │   AI Providers   │  │
│  │  Database   │  │  Integration │  │  (OpenAI, etc)   │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## Core Design Principles

### 1. **Type Safety First**
- TypeScript throughout the codebase
- Generated Supabase types from database schema
- Strict type checking enabled

### 2. **Component-Based Architecture**
- Modular, reusable React components
- Clear separation of concerns
- Consistent component patterns

### 3. **Server-Side Rendering (SSR)**
- Next.js App Router for optimal performance
- Server Components where possible
- Client Components for interactivity

### 4. **Real-time Capabilities**
- HTTP streaming for AI responses
- WebSocket-ready architecture
- Supabase real-time subscriptions

## Application Layers

### 1. **Presentation Layer** (`/src/app`, `/src/components`)
- **Pages**: Next.js App Router pages
- **Layouts**: Shared layout components
- **UI Components**: Reusable interface elements
- **Theme System**: Dark/light mode with 12 themes

### 2. **Business Logic Layer** (`/src/lib`)
- **Services**: Core business logic
- **AI Integration**: Model management and interaction
- **Chat System**: Thread and message management
- **Authentication**: User session handling

### 3. **Data Access Layer**
- **Supabase Client**: Database operations
- **Type Definitions**: Generated from schema
- **Row-Level Security**: Database-level access control

### 4. **External Integrations**
- **AI Providers**: OpenAI, Anthropic, Cohere, etc.
- **Haive Backend**: Custom AI processing
- **OAuth Providers**: Third-party authentication

## Key Architectural Patterns

### 1. **Route Organization**
```
app/
├── (auth)/          # Public authentication routes
├── (protected)/     # Protected application routes
├── api/             # API endpoints
└── [dynamic]/       # Dynamic routes
```

### 2. **Component Structure**
```
components/
├── ui/              # Base UI components (shadcn/ui)
├── chat/            # Chat-specific components
├── dashboard/       # Dashboard components
└── [feature]/       # Feature-specific components
```

### 3. **Service Pattern**
```typescript
// Example service structure
class ChatService {
  constructor(private supabase: SupabaseClient) {}
  
  async createThread() { /* ... */ }
  async sendMessage() { /* ... */ }
  async getMessages() { /* ... */ }
}
```

### 4. **API Route Pattern**
```typescript
// Consistent API structure
export async function POST(req: Request) {
  // 1. Authentication check
  // 2. Input validation
  // 3. Business logic
  // 4. Response formatting
}
```

## Data Flow

### 1. **Chat Message Flow**
```
User Input → Chat UI → API Route → Validation
    ↓                                    ↓
Database ← Message Saved ← Haive Backend ← AI Provider
    ↓                           ↓
UI Update ← Stream Response ←───┘
```

### 2. **Authentication Flow**
```
Login Request → Supabase Auth → Session Created
       ↓              ↓              ↓
   Validation    JWT Token    Database User
       ↓              ↓              ↓
   Error/Success  Cookies     Protected Routes
```

## Security Architecture

### 1. **Authentication & Authorization**
- Supabase Auth for user management
- JWT tokens for session management
- Protected route middleware
- API route authentication checks

### 2. **Database Security**
- Row-Level Security (RLS) policies
- User isolation for private data
- Team-based access control
- Secure API key storage

### 3. **API Security**
- Rate limiting (10 req/min production)
- Input validation with Zod
- CORS configuration
- Environment-based secrets

## Performance Optimizations

### 1. **Frontend Optimizations**
- Next.js automatic code splitting
- Image optimization with next/image
- Font optimization
- Static generation where possible

### 2. **API Optimizations**
- Response streaming for AI outputs
- Efficient database queries
- Connection pooling
- Caching strategies

### 3. **Development vs Production**
- Mock responses in development
- Environment-specific configurations
- Development tools and debugging
- Production error handling

## Scalability Considerations

### 1. **Horizontal Scaling**
- Stateless application design
- Database connection pooling
- External session storage
- CDN for static assets

### 2. **Vertical Scaling**
- Efficient resource usage
- Optimized database queries
- Streaming responses
- Background job processing

## Future Architecture Considerations

### 1. **WebSocket Implementation**
- Real-time chat updates
- Collaborative features
- Live notifications
- Presence indicators

### 2. **Microservices Potential**
- AI processing service
- Notification service
- Analytics service
- File processing service

### 3. **Caching Layer**
- Redis for session management
- Response caching
- Database query caching
- Static asset caching
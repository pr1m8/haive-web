# Staidium Web Application - Developer Documentation

Welcome to the comprehensive developer documentation for the Staidium web application. This documentation provides a complete understanding of the codebase architecture, components, and workflows.

## 📁 Documentation Structure

- **[Architecture](./architecture/)** - System design, patterns, and technical decisions
- **[API Documentation](./api/)** - REST endpoints, WebSocket interfaces, and data formats
- **[Components](./components/)** - UI components, layouts, and design system
- **[Features](./features/)** - Feature-specific documentation and implementation guides
- **[Setup Guide](./setup/)** - Installation, configuration, and deployment
- **[Development](./development/)** - Development workflows, best practices, and debugging

## 🚀 Quick Start

1. **[Getting Started Guide](./setup/getting-started.md)** - Set up your development environment
2. **[Architecture Overview](./architecture/overview.md)** - Understand the system design
3. **[API Reference](./api/README.md)** - Explore available endpoints
4. **[Component Library](./components/README.md)** - Browse reusable components

## 🛠️ Tech Stack Overview

- **Framework**: Next.js 15.2.4 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS + shadcn/ui
- **AI Integration**: Multiple LLM providers (OpenAI, Anthropic, etc.)
- **Authentication**: Supabase Auth
- **Real-time**: HTTP streaming (WebSocket ready)

## 📊 Project Overview

Staidium is an enterprise-grade AI platform that provides:

- **Multi-model Chat Interface** - Interact with various AI models
- **Thread Management** - Organize conversations and knowledge
- **Team Collaboration** - Share and collaborate on AI interactions
- **Model Marketplace** - Browse and access different AI models
- **Developer Tools** - API keys, testing interfaces, and integrations
- **Customization** - Themes, settings, and personalization

## 🗺️ Key Directories

```
staidium3/
├── src/
│   ├── app/          # Next.js App Router pages and API routes
│   ├── components/   # React components library
│   ├── lib/          # Core services and utilities
│   ├── hooks/        # Custom React hooks
│   ├── types/        # TypeScript type definitions
│   └── utils/        # Utility functions
├── docs/             # Project documentation
├── supabase/         # Database migrations and config
└── public/           # Static assets
```

## 🔐 Authentication Flow

The application uses Supabase Auth with:
- Protected routes wrapper at `(protected)` layout
- Public routes at `(auth)` layout
- API route protection via session validation
- Row-Level Security (RLS) in database

## 🤖 AI Integration

Supports multiple AI providers:
- OpenAI (GPT-4, GPT-3.5)
- Anthropic (Claude models)
- Cohere
- Hugging Face
- Custom Haive backend integration

## 📚 Additional Resources

- [Database Schema](./architecture/database-schema.md)
- [Component Guidelines](./components/guidelines.md)
- [API Integration Guide](./api/integration-guide.md)
- [Deployment Guide](./setup/deployment.md)
- [Troubleshooting](./development/troubleshooting.md)

## 🤝 Contributing

Please refer to the [Development Guide](./development/contributing.md) for contribution guidelines and coding standards.

---

Last Updated: January 2025
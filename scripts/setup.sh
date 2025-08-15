#!/bin/bash

# Setup script for Staidium development environment

echo "🚀 Setting up Staidium development environment..."
echo ""

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18 or higher is required. Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Copy env file if it doesn't exist
if [ ! -f .env.local ]; then
    echo ""
    echo "📝 Creating .env.local from .env.example..."
    cp .env.example .env.local
    echo "✅ Created .env.local - Please update it with your values"
fi

# Check environment variables
echo ""
node scripts/check-env.js

# Setup git hooks (if using husky in future)
# echo ""
# echo "🪝 Setting up git hooks..."
# npx husky install

# Generate TypeScript types
echo ""
echo "🔧 Generating TypeScript types..."
npm run type-check

# Create necessary directories
echo ""
echo "📁 Creating necessary directories..."
mkdir -p public/uploads
mkdir -p logs
mkdir -p tmp

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update your .env.local file with your Supabase credentials"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Visit http://localhost:3000"
echo ""
echo "For more information, see docs/claude_docs/setup/getting-started.md"
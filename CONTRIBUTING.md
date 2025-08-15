# Contributing to Staidium

Thank you for your interest in contributing to Staidium! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)
- [Community](#community)

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- **Be respectful**: Treat everyone with respect and kindness
- **Be inclusive**: Welcome diverse perspectives and experiences
- **Be constructive**: Provide helpful feedback and accept criticism gracefully
- **Be professional**: Maintain professionalism in all interactions

## Getting Started

1. **Fork the repository**
   ```bash
   # Fork via GitHub UI, then clone
   git clone https://github.com/YOUR_USERNAME/staidium.git
   cd staidium3
   ```

2. **Set up development environment**
   ```bash
   # Install dependencies
   npm install
   
   # Copy environment variables
   cp .env.example .env.local
   
   # Set up database (see docs/claude_docs/setup/getting-started.md)
   ```

3. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Process

### 1. Before You Start

- Check existing [issues](https://github.com/staidium/staidium/issues) and [pull requests](https://github.com/staidium/staidium/pulls)
- Discuss major changes in an issue first
- Ensure your idea aligns with project goals

### 2. Branch Naming

Use descriptive branch names:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test improvements
- `chore/` - Maintenance tasks

Examples:
- `feature/add-claude-integration`
- `fix/chat-streaming-error`
- `docs/update-api-reference`

### 3. Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject

[optional body]

[optional footer(s)]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting, missing semicolons, etc.
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

Examples:
```bash
feat(chat): add message threading support
fix(auth): resolve OAuth redirect loop
docs(api): update endpoint documentation
```

### 4. Development Workflow

1. **Write code**
   - Follow existing patterns
   - Keep changes focused
   - Add tests for new features

2. **Test locally**
   ```bash
   # Run tests
   npm test
   
   # Type check
   npm run type-check
   
   # Lint
   npm run lint
   ```

3. **Update documentation**
   - Update relevant docs
   - Add JSDoc comments
   - Update CHANGELOG.md

## Submitting Changes

### Pull Request Process

1. **Ensure quality**
   - All tests pass
   - No TypeScript errors
   - Code is linted
   - Documentation updated

2. **Create pull request**
   - Use a clear, descriptive title
   - Reference related issues
   - Provide detailed description
   - Include screenshots for UI changes

3. **PR template**
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update
   
   ## Testing
   - [ ] Tests pass locally
   - [ ] Added new tests
   - [ ] Manual testing completed
   
   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-reviewed code
   - [ ] Updated documentation
   - [ ] No console.logs left
   
   ## Screenshots
   (if applicable)
   
   ## Related Issues
   Fixes #123
   ```

4. **Review process**
   - Respond to feedback promptly
   - Make requested changes
   - Keep PR updated with main branch

## Coding Standards

### TypeScript

```typescript
// Use explicit types
interface UserProps {
  name: string;
  age: number;
}

// Avoid 'any'
// ❌ Bad
const data: any = fetchData();

// ✅ Good
const data: UserData = fetchData();

// Use proper error handling
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed', error);
  // Handle error appropriately
}
```

### React

```typescript
// Functional components only
export function Component({ prop }: Props) {
  return <div>{prop}</div>;
}

// Custom hooks for logic
function useCustomLogic() {
  // Extract complex logic
  return { data, loading, error };
}

// Proper prop types
interface ComponentProps {
  title: string;
  onAction: () => void;
  children?: React.ReactNode;
}
```

### File Organization

```
feature/
├── components/     # UI components
├── hooks/         # Custom hooks
├── lib/           # Business logic
├── types/         # TypeScript types
└── utils/         # Helper functions
```

### Naming Conventions

- **Files**: `kebab-case.tsx`
- **Components**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Types/Interfaces**: `PascalCase`

## Testing

### Test Requirements

- Write tests for new features
- Maintain existing test coverage
- Test edge cases
- Include integration tests

### Test Structure

```typescript
describe('Component', () => {
  it('should render correctly', () => {
    // Arrange
    const props = { title: 'Test' };
    
    // Act
    render(<Component {...props} />);
    
    // Assert
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
  
  it('should handle user interaction', async () => {
    // Test user interactions
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch

# Run specific test
npm test -- button.test.tsx
```

## Documentation

### Code Documentation

```typescript
/**
 * Fetches user data from the API
 * @param userId - The ID of the user to fetch
 * @returns Promise containing user data
 * @throws {ApiError} When the API request fails
 */
export async function fetchUser(userId: string): Promise<User> {
  // Implementation
}
```

### Documentation Updates

When to update docs:
- Adding new features
- Changing APIs
- Modifying configuration
- Updating dependencies

Where to document:
- Code comments for complex logic
- README for setup changes
- API docs for endpoint changes
- Component docs for new UI elements

## Common Tasks

### Adding a New Feature

1. Create feature branch
2. Implement feature with tests
3. Update documentation
4. Submit PR

### Fixing a Bug

1. Create issue if not exists
2. Write failing test
3. Fix the bug
4. Ensure test passes
5. Submit PR

### Updating Dependencies

1. Check compatibility
2. Update package.json
3. Test thoroughly
4. Document breaking changes

## Development Tips

### Performance

- Use React.memo for expensive components
- Implement proper loading states
- Optimize database queries
- Use proper caching strategies

### Security

- Never commit secrets
- Validate all inputs
- Use parameterized queries
- Follow OWASP guidelines

### Accessibility

- Use semantic HTML
- Add ARIA labels
- Ensure keyboard navigation
- Test with screen readers

## Getting Help

- **Documentation**: `/docs/claude_docs/`
- **Discord**: [Join our Discord](https://discord.gg/staidium)
- **Issues**: [GitHub Issues](https://github.com/staidium/staidium/issues)
- **Discussions**: [GitHub Discussions](https://github.com/staidium/staidium/discussions)

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Given credit in the changelog

Thank you for contributing to Staidium! 🎉
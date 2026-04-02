# Contributing to BudgetApp

Thank you for your interest in contributing to BudgetApp! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and constructive
- Focus on the code, not the person
- Help others learn and grow
- Report issues respectfully

## Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Expo CLI (`npm install -g expo-cli`)
- Xcode (macOS) or Android Studio (Linux/Windows)

### Setup Development Environment

1. **Fork the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/BudgetApp.git
   cd BudgetApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

4. **Start development**
   ```bash
   npm start
   ```

## Development Workflow

### Branch Naming
- Feature: `feature/description-of-feature`
- Bug fix: `fix/description-of-bug`
- Docs: `docs/description-of-docs`
- Chore: `chore/description-of-task`

Example: `feature/add-bill-notifications`

### Commit Messages

Follow conventional commits:
```
type(scope): description

[optional body]

[optional footer]
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Tests
- `chore`: Build, deps, etc.

**Examples**:
```
feat(expenses): add expense filtering by category
fix(budget): correct weekly budget calculation
docs(setup): add troubleshooting section
```

### Pull Request Process

1. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature
   ```

2. **Make changes**
   - Keep commits atomic and focused
   - Write descriptive commit messages
   - Update tests and documentation

3. **Test your changes**
   ```bash
   npm test
   npm run lint
   ```

4. **Push to your fork**
   ```bash
   git push origin feature/your-feature
   ```

5. **Create Pull Request**
   - Use descriptive title
   - Fill out PR template
   - Reference related issues
   - Wait for review

### PR Title Format
```
[Type] Short description

- Change 1
- Change 2
- Change 3
```

Example:
```
[Feat] Add expense export to CSV

- Implement export service
- Add export button to settings
- Add test coverage
```

## Code Style Guide

### TypeScript
- Use strict mode (default in tsconfig)
- Add type annotations to function parameters and returns
- Use interfaces for object types
- Avoid `any` type

```typescript
// ❌ Bad
function addExpense(expense) {
  return expense;
}

// ✅ Good
function addExpense(expense: Expense): Promise<Expense> {
  return saveExpense(expense);
}
```

### React/React Native
- Use functional components
- Use hooks (useState, useContext, useMemo, useCallback)
- Prefer destructuring
- Use descriptive variable names

```typescript
// ❌ Bad
const ExpenseList = () => {
  const [e, setE] = useState([]);
  expect.useEffect(() => {
    getExp().then(data => setE(data));
  }, []);
  return <View>{e.map(item => <Text>{item.amount}</Text>)}</View>;
};

// ✅ Good
const ExpenseList = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  
  useEffect(() => {
    expenseService.getExpenses().then(setExpenses);
  }, []);
  
  return (
    <View>
      {expenses.map((expense) => (
        <Text key={expense.id}>${expense.amount}</Text>
      ))}
    </View>
  );
};
```

### Redux
- Keep slices focused
- Use `createSlice` from Redux Toolkit
- Avoid mutating state
- Name actions descriptively

```typescript
// ✅ Good
const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
    },
    removeExpense: (state, action: PayloadAction<string>) => {
      state.expenses = state.expenses.filter(
        (exp) => exp.id !== action.payload
      );
    },
  },
});
```

### Comments
- Explain *why*, not *what*
- Use TSDoc for public APIs
- Keep comments up-to-date

```typescript
// ❌ Bad
// add expense to array
expenses.push(newExpense);

// ✅ Good
// Add expense to the beginning for newest-first UI ordering
expenses.unshift(newExpense);

/**
 * Calculates suggested weekly savings based on remaining budget
 * @param userId - User identifier
 * @param remaining - Remaining budget for the week
 * @returns Suggested savings amount
 */
export async function calculateSuggestedSavings(
  userId: string,
  remaining: number
): Promise<number> {
  // Implementation...
}
```

## Testing

### Unit Tests (Services)
```bash
npm test expenseService
```

### Integration Tests
```bash
npm test -- --testPathPattern=integration
```

### Running All Tests
```bash
npm test
```

### Writing Tests
```typescript
describe('expenseService', () => {
  beforeEach(() => {
    // Setup
  });

  it('should add expense to database', async () => {
    // Arrange
    const expense = { amount: 50, category: 'Food' };
    
    // Act
    const result = await expenseService.addExpense('user1', expense);
    
    // Assert
    expect(result.id).toBeDefined();
    expect(result.amount).toBe(50);
  });
});
```

## Documentation

### Updating README
- Keep quick start accurate
- Update feature list if adding features
- Update tech stack if adding dependencies

### Adding Architecture Documentation
- Document new patterns in `docs/ARCHITECTURE.md`
- Explain trade-offs
- Include examples

### API Documentation
- Use JSDoc comments
- Include parameter types and return types
- Provide usage examples

## Performance Considerations

- Profile before optimizing
- Use React DevTools Profiler
- Avoid unnecessary re-renders (useMemo, useCallback)
- Optimize database queries with indexes

## Security

- Never commit `.env` files with real secrets
- Validate all user inputs
- Sanitize text inputs
- Use HTTPS for API calls
- Report security issues privately

## Debugging

### Common Issues

**App won't start**
- Clear cache: `npm start -- --clear`
- Reinstall: `rm -rf node_modules && npm install`
- Check Node version: `node --version` (should be 18+)

**Database errors**
- Check `DatabaseService.ts` initialization
- Ensure tables are created before operations
- Check SQLite version compatibility

**Redux state not updating**
- Verify reducers are not mutating state
- Check action payloads
- Use Redux DevTools

### Debugging Tools
- React Native Debugger
- Flipper
- Redux DevTools
- Chrome DevTools (Web)

## Resources

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Redux Documentation](https://redux.js.org/api/api-reference)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Questions?

- Open an issue for bugs
- Discuss features in discussions
- Email: contact@budgetapp.dev

## Recognition

Contributors will be recognized in:
- `CONTRIBUTORS.md` file
- GitHub contributors page
- Project releases notes

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to BudgetApp! 🎉

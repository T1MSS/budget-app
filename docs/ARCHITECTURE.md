# 🏗️ Architecture Overview

## Project Structure

### High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│           USER INTERFACE LAYER                  │
│  ┌──────────┬──────────┬──────────────┐         │
│  │Dashboard │Expenses  │Budget  |Bills│  ...   │
│  └──────────┴──────────┴──────────────┘         │
│                    ↓                             │
├─────────────────────────────────────────────────┤
│        STATE MANAGEMENT (Redux)                 │
│  ┌──────────┬──────────┬──────────┐            │
│  │Expenses  │Budget    │Savings   │  ...       │
│  │Slice     │Slice     │Slice     │            │
│  └──────────┴──────────┴──────────┘            │
│                    ↓                             │
├─────────────────────────────────────────────────┤
│         BUSINESS LOGIC LAYER (Services)         │
│  ┌─────────────────────────────────────────┐  │
│  │ expenseService │ budgetService │ aiService  │
│  │ savingsService │ billService │ notifications│
│  └─────────────────────────────────────────┘  │
│                    ↓                             │
├─────────────────────────────────────────────────┤
│           DATA ACCESS LAYER                     │
│  ┌──────────────────────────────────────────┐ │
│  │        SQLite Database                    │ │
│  │   (Local Storage via expo-sqlite)         │ │
│  └──────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## Layers Explained

### 1. Presentation Layer (UI)

**Location**: `src/screens/`

- **Navigation.tsx**: Bottom tab navigation setup
- **Dashboard.tsx**: Main overview screen
- **ExpenseTracker.tsx**: Expense management UI
- **Budget.tsx**: Budget visualization and management
- **Savings.tsx**: Savings goals management
- **Bills.tsx**: Bill reminders and tracking
- **AIAssistant.tsx**: AI insights display
- **Settings.tsx**: App configuration

**Responsibilities**:
- Render UI components
- Capture user input
- Display data from Redux store
- Handle navigation
- Show loading/error states

### 2. State Management Layer (Redux)

**Location**: `src/store/`

**Store Structure**:
```typescript
{
  expenses: {
    expenses: [],
    weeklyTotal: 0,
    loading: false,
    error: null
  },
  budget: {
    budget: null,
    spent: 0,
    remaining: 0,
    percentage: 0,
    loading: false,
    error: null
  },
  savings: {
    goals: [],
    totalSavings: 0,
    loading: false,
    error: null
  },
  bills: {
    bills: [],
    upcomingBills: [],
    unpaidTotal: 0,
    loading: false,
    error: null
  },
  insights: {
    insights: [],
    patterns: [],
    loading: false,
    error: null,
    lastGenerated: null
  },
  user: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null
  }
}
```

**Slices**:
- `expenseSlice` - Expense state management
- `budgetSlice` - Budget state management
- `savingsSlice` - Savings state management
- `billSlice` - Bill state management
- `insightSlice` - AI insights state
- `userSlice` - User state

**Benefits**:
- Centralized state management
- Time-travel debugging
- Predictable state updates
- Easy testing

### 3. Business Logic Layer (Services)

**Location**: `src/services/`

**Services**:

#### expenseService
```typescript
- addExpense(userId, amount, category, description, date)
- getExpenses(userId)
- getWeeklyExpenses(userId, date)
- getWeeklySummary(userId)
- getCategoryBreakdown(userId)
- getSpendingTrends(userId, weeks)
- updateExpense(id, ...)
- deleteExpense(id)
```

#### budgetService
```typescript
- setWeeklyBudget(userId, amount)
- getCurrentBudget(userId)
- getBudgetStatus(userId)
- isBudgetExceeded(userId)
- isNearingBudget(userId, threshold)
- getBudgetHistory(userId, weeks)
- getSpendingVsBudget(userId)
```

#### savingsService
```typescript
- createGoal(userId, title, target, priority)
- getGoals(userId)
- getActiveGoals(userId)
- addToGoal(goalId, amount)
- calculateSuggestedSavings(userId, available)
- updateGoal(goalId, ...)
- deleteGoal(goalId)
```

#### billService
```typescript
- addBill(userId, name, amount, dueDate, ...)
- getBills(userId)
- getUpcomingBills(userId, daysAhead)
- markBillAsPaid(billId)
- getBillsSummary(userId)
- updateBill(billId, ...)
- deleteBill(billId)
```

#### aiService
```typescript
- analyzeSpendingPatterns(userId)
- generateInsights(userId)
- generateWeeklySummary(userId)
- getSpendingComparison(userId)
- getInsights(userId, limit)
- saveInsight(userId, insight)
```

#### notificationService
```typescript
- requestPermissions()
- sendNotification(title, body, data)
- scheduleNotification(title, body, date, data)
- checkAndScheduleBillReminders(userId)
- checkAndSendBudgetAlert(userId)
- scheduleDailyReminders(userId)
```

#### database
```typescript
- initializeDatabase()
- getDatabase()
- createTables()
- resetDatabase()
- closeDatabase()
```

**Responsibilities**:
- Implement business rules
- Perform calculations
- Manage data operations
- Coordinate between UI and data layer

### 4. Data Access Layer (Database)

**Location**: Uses `expo-sqlite`

**Features**:
- SQLite database for local storage
- Automatic migrations
- Transaction support
- Index optimization
- Data encryption (OS level)

## Data Flow

### Adding an Expense - Data Flow Example

```
User Input (UI)
        ↓
  ↓─────────────────────────────────────────┐
        ↓
  Dispatch Redux Action (addExpense)
        ↓
  Service: expenseService.addExpense()
        ↓
  Database: INSERT into expenses table
        ↓
  Service returns Expense object
        ↓
  Redux Slice updates state
        ↓
  Component receives updated state
        ↓
  UI re-renders with new expense
```

## Component Architecture

### Screen Components
- Fetch data from Redux store
- Dispatch actions via services
- Handle user interactions
- Manage local UI state (modals, inputs, etc.)
- Display loading/error states

### Service Components
- Pure business logic functions
- No React or Redux dependencies
- Database operations
- Data calculations
- Can be tested independently

### Redux Slices
- Define initial state
- Create reducers
- Export actions
- Handle state updates

## Notification Flow

```
App Initialization
        ↓
Request Notification Permissions
        ↓
Setup Notification Listeners
        ↓
Daily/Hourly Checks (background)
        ↓
Check Bill Reminders
Check Budget Alerts
Check Savings Updates
        ↓
Schedule/Send Notifications
        ↓
User receives notification
```

## AI Analysis Flow

```
User Opens AI Assistant Screen
        ↓
Trigger: aiService.generateInsights()
        ↓
Analyze Spending Patterns
        ↓
Check Budget Status
        ↓
Analyze Bills Overview
        ↓
Check Savings Progress
        ↓
Generate Insights Array
        ↓
Save to Database
        ↓
Update Redux Store
        ↓
Display to User
```

## State Management Best Practices

### Actions Always Immutable
```typescript
// ❌ Wrong - mutating state
state.expenses.push(newExpense);

// ✅ Correct - creating new array
return [...state.expenses, newExpense];
```

### Normalized State
- Expenses, Bills, etc. stored as arrays
- Easy to filter, map, reduce
- Quick lookups by ID

### Redux Thunks (If Needed)
```typescript
// Can add redux-thunk middleware for async actions
const fetchExpenses = (userId) => async (dispatch) => {
  dispatch(setLoading(true));
  const expenses = await expenseService.getExpenses(userId);
  dispatch(setExpenses(expenses));
  dispatch(setLoading(false));
};
```

## Performance Optimizations

### 1. Memoization
```typescript
// Use useMemo for expensive computations
const weeklyTotal = useMemo(
  () => expenses.reduce((sum, exp) => sum + exp.amount, 0),
  [expenses]
);
```

### 2. Selective Redux Updates
- Only update relevant portion of state
- Don't merge entire objects unnecessarily
- Use indexed lookups for faster updates

### 3. Database Queries
- Index frequently queried fields
- Use date ranges instead of full table scans
- Cache results in Redis-like pattern

### 4. UI Rendering
- Lazy load charts with `useMemo`
- Virtualize long lists if needed
- Debounce user input

## Testing Strategy

### Unit Tests (Services)
```typescript
describe('expenseService', () => {
  it('should add expense correctly', async () => {
    const expense = await expenseService.addExpense(...);
    expect(expense.id).toBeDefined();
  });
});
```

### Integration Tests (UI + Services)
```typescript
describe('ExpenseTracker Screen', () => {
  it('should display added expenses', async () => {
    // Add expense via service
    // Check if appears in UI
  });
});
```

### Redux Tests
```typescript
describe('expenseSlice', () => {
  it('should add expense to state', () => {
    const state = expenseReducer(initialState, addExpense(expense));
    expect(state.expenses).toContain(expense);
  });
});
```

## Security Considerations

1. **Data Encryption**
   - iOS: Keychain encryption
   - Android: Keystore encryption
   - OS handles automatically

2. **Input Validation**
   - Validate amounts (positive, max values)
   - Sanitize text inputs
   - Validate dates

3. **Authentication**
   - Optional biometric auth
   - Session management
   - No sensitive data in logs

4. **API Security** (If cloud sync added)
   - Use HTTPS only
   - JWT token encryption
   - Rate limiting
   - Input validation

## Scalability Considerations

### Current Limitations
- Local storage only (up to ~50MB)
- Single device per account
- No real-time sync

### Future Improvements
- Cloud sync backend
- Multi-device sync
- Collaborative budgeting
- Advanced analytics
- Machine learning insights

## Deployment Architecture

### Development
```
Local Machine
    ↓
Expo CLI
    ↓
Simulator/Emulator/Physical Device
```

### Production
```
GitHub Repository
    ↓
EAS Build
    ↓
App Store / Google Play
    ↓
User Device
```

---

**Clean architecture ensures maintainability, testability, and scalability.**

# 📊 Database Schema Documentation

## Overview

BudgetApp uses SQLite for local data storage. All data is encrypted and stored on the device. The database is automatically initialized on first app launch.

## Database Initialization

The database is created with:
- WAL (Write-Ahead Logging) for better concurrency
- Foreign key constraints enabled
- Indexed primary lookups for performance

## Tables

### 1. Users Table
Stores user account information and preferences.

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  currency TEXT DEFAULT 'USD',
  theme TEXT DEFAULT 'auto',
  biometric_enabled BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique user identifier (UUID)
- `name` - User's full name
- `email` - User's email address
- `currency` - Preferred currency code (e.g., 'USD', 'EUR')
- `theme` - Theme preference ('light', 'dark', 'auto')
- `biometric_enabled` - Boolean for biometric auth
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

### 2. Expenses Table
Tracks all user expenses.

```sql
CREATE TABLE expenses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_expenses_user_date ON expenses(user_id, date);
CREATE INDEX idx_expenses_category ON expenses(category);
```

**Columns:**
- `id` - Unique expense identifier (UUID)
- `user_id` - Reference to users table
- `amount` - Expense amount in decimal format
- `category` - Category (food, transportation, entertainment, etc.)
- `description` - Optional expense details
- `date` - Expense date and time
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

**Indexes:**
- User ID + Date for weekly/monthly queries
- Category for breakdown queries

**Categories:**
- `food` - Restaurants, groceries
- `transportation` - Gas, public transport, taxis
- `entertainment` - Movies, games, hobbies
- `utilities` - Electricity, water, internet
- `healthcare` - Medical, pharmacy
- `shopping` - General shopping
- `education` - Books, courses, tuition
- `other` - Miscellaneous

### 3. Budget Table
Stores weekly budget information.

```sql
CREATE TABLE budget (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  weekly_limit REAL NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_budget_user_date ON budget(user_id, start_date);
```

**Columns:**
- `id` - Unique budget identifier
- `user_id` - Reference to users table
- `weekly_limit` - Budget limit amount
- `start_date` - Week start date (Monday)
- `end_date` - Week end date (Sunday)
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

**Notes:**
- One budget per week per user
- Spent amount calculated from expenses within start/end dates
- Automatically resets weekly

### 4. Savings Goals Table
Tracks user savings goals.

```sql
CREATE TABLE savings_goals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  target_amount REAL NOT NULL,
  current_amount REAL DEFAULT 0,
  due_date DATETIME,
  priority TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_savings_user ON savings_goals(user_id);
```

**Columns:**
- `id` - Unique goal identifier
- `user_id` - Reference to users table
- `title` - Goal title (e.g., "Emergency Fund")
- `target_amount` - Goal target amount
- `current_amount` - Current saved amount
- `due_date` - Optional target date
- `priority` - 'short-term' (0-12 months) or 'long-term' (12+ months)
- `description` - Optional goal details
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

### 5. Bills Table
Stores bill reminders and tracking.

```sql
CREATE TABLE bills (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  due_date DATETIME NOT NULL,
  category TEXT NOT NULL,
  is_paid BOOLEAN DEFAULT 0,
  description TEXT,
  reminder_days_before INTEGER DEFAULT 3,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_bills_user_due ON bills(user_id, due_date);
```

**Columns:**
- `id` - Unique bill identifier
- `user_id` - Reference to users table
- `name` - Bill name (e.g., "Electric Bill")
- `amount` - Bill amount
- `due_date` - Payment due date
- `category` - Bill category (utilities, rent, insurance, subscription, loan, other)
- `is_paid` - Boolean payment status
- `description` - Optional bill details
- `reminder_days_before` - Days before due date to send reminder (default: 3)
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

### 6. AI Insights Table
Caches AI-generated insights.

```sql
CREATE TABLE ai_insights (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  actionable BOOLEAN DEFAULT 0,
  suggested_action TEXT,
  severity TEXT NOT NULL,
  generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_insights_user_date ON ai_insights(user_id, generated_at DESC);
```

**Columns:**
- `id` - Unique insight identifier
- `user_id` - Reference to users table
- `type` - Insight type (spending-pattern, savings-recommendation, budget-warning, expense-reduction)
- `title` - Insight title
- `message` - Detailed message
- `actionable` - Whether insight has action items
- `suggested_action` - Recommended action
- `severity` - 'info', 'warning', or 'critical'
- `generated_at` - When insight was generated

### 7. Spending Patterns Table
Caches calculated spending patterns.

```sql
CREATE TABLE spending_patterns (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL,
  total_spent REAL NOT NULL,
  percentage REAL NOT NULL,
  trend TEXT NOT NULL,
  week_over_week REAL NOT NULL,
  calculated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE INDEX idx_patterns_user ON spending_patterns(user_id);
```

**Columns:**
- `id` - Unique pattern identifier
- `user_id` - Reference to users table
- `category` - Expense category
- `total_spent` - Total in category
- `percentage` - Percentage of total spending
- `trend` - 'increasing', 'decreasing', or 'stable'
- `week_over_week` - Week-over-week change percentage
- `calculated_at` - When calculated

### 8. Notifications Table
Tracks sent and scheduled notifications.

```sql
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  bill_id TEXT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_sent BOOLEAN DEFAULT 0,
  scheduled_for DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(bill_id) REFERENCES bills(id)
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_sent);
```

**Columns:**
- `id` - Unique notification identifier
- `user_id` - Reference to users table
- `bill_id` - Optional reference to bill
- `type` - Notification type (bill_reminder, budget_alert, savings_update, weekly_insight)
- `title` - Notification title
- `body` - Notification message
- `is_sent` - Whether notification was sent
- `scheduled_for` - When to send (scheduled notifications)
- `created_at` - Record creation timestamp

## Data Types

- **TEXT**: String values, UUIDs
- **REAL**: Decimal numbers (amounts, percentages)
- **BOOLEAN**: True/False values (0 or 1)
- **DATETIME**: ISO 8601 format datetime strings
- **INTEGER**: Whole numbers

## Relationships

```
users (1) ──────→ (N) expenses
users (1) ──────→ (N) budget
users (1) ──────→ (N) savings_goals
users (1) ──────→ (N) bills
users (1) ──────→ (N) ai_insights
users (1) ──────→ (N) spending_patterns
users (1) ──────→ (N) notifications
bills (1) ──────→ (N) notifications
```

## Queries

### Weekly Expense Total
```sql
SELECT SUM(amount) as total FROM expenses 
WHERE user_id = ? 
AND date >= ? 
AND date <= ?
```

### Category Breakdown
```sql
SELECT category, SUM(amount) as total 
FROM expenses 
WHERE user_id = ? 
AND date >= ? 
AND date <= ?
GROUP BY category
```

### Budget Status
```sql
SELECT * FROM budget 
WHERE user_id = ? 
AND start_date = ?
```

### Active Savings Goals
```sql
SELECT * FROM savings_goals 
WHERE user_id = ? 
AND current_amount < target_amount
ORDER BY priority
```

### Upcoming Bills
```sql
SELECT * FROM bills 
WHERE user_id = ? 
AND due_date >= ? 
AND due_date <= ?
AND is_paid = 0
ORDER BY due_date
```

## Performance Considerations

1. **Indexes**: Queries on user_id and dates are indexed for fast lookups
2. **WAL Mode**: Improves concurrent read/write performance
3. **Caching**: Spending patterns are cached in separate table
4. **Cleanup**: Old insights can be pruned periodically

## Backup & Recovery

### Manual Backup
```typescript
// Export database
const backup = await getDatabase().execAsync('VACUUM');
```

### Restore from Backup
```typescript
// User can restore from cloud backup or previous exports
```

## Data Privacy

- All data stored locally on device
- No data sent to servers by default
- Encrypted by OS (iOS Keychain, Android Keystore)
- User can export and delete data anytime

---

**Database size typically remains under 10MB even with years of data.**

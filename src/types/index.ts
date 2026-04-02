// Expense types
export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type ExpenseCategory =
  | 'food'
  | 'transportation'
  | 'entertainment'
  | 'utilities'
  | 'healthcare'
  | 'shopping'
  | 'education'
  | 'other';

export interface ExpenseSummary {
  total: number;
  byCategory: Record<ExpenseCategory, number>;
  count: number;
  period: 'day' | 'week' | 'month';
}

// Budget types
export interface Budget {
  id: string;
  weeklyLimit: number;
  startDate: Date;
  endDate: Date;
  spent: number;
  remaining: number;
  createdAt: Date;
  updatedAt: Date;
}

// Savings types
export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  dueDate?: Date;
  priority: 'short-term' | 'long-term';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavingsProgress {
  goalId: string;
  milestone: number; // percentage
  lastUpdated: Date;
}

// Bills types
export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: Date;
  category: BillCategory;
  isPaid: boolean;
  description?: string;
  reminderDaysBefore?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type BillCategory =
  | 'utilities'
  | 'rent'
  | 'insurance'
  | 'subscription'
  | 'loan'
  | 'other';

// AI Insights
export interface AIInsight {
  id: string;
  type: 'spending-pattern' | 'savings-recommendation' | 'budget-warning' | 'expense-reduction';
  title: string;
  message: string;
  actionable: boolean;
  suggestedAction?: string;
  severity: 'info' | 'warning' | 'critical';
  generatedAt: Date;
}

export interface SpendingPattern {
  category: ExpenseCategory;
  totalSpent: number;
  percentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  weekOverWeek: number; // percentage change
}

// User settings
export interface UserSettings {
  currency: string;
  theme: 'light' | 'dark' | 'auto';
  enableNotifications: boolean;
  notificationPreferences: {
    budgetAlert: boolean;
    billReminder: boolean;
    savingsUpdate: boolean;
    weeklyInsight: boolean;
  };
  biometricEnabled: boolean;
  dataBackup: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  settings: UserSettings;
  createdAt: Date;
  updatedAt: Date;
}

// Dashboard state
export interface DashboardData {
  weeklyExpenses: Expense[];
  currentBudget: Budget;
  activeSavingsGoals: SavingsGoal[];
  upcomingBills: Bill[];
  spendingPatterns: SpendingPattern[];
  aiInsights: AIInsight[];
}

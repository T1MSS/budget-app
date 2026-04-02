import { getDatabase } from './database';
import { Budget } from '@types';
import { v4 as uuidv4 } from 'uuid';
import { startOfWeek, endOfWeek } from 'date-fns';
import { expenseService } from './expenseService';

export const budgetService = {
  // Set a weekly budget
  async setWeeklyBudget(userId: string, weeklyLimit: number, date: Date = new Date()): Promise<Budget> {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const startDate = startOfWeek(date);
    const endDate = endOfWeek(date);

    // Check if budget already exists for this week
    const existing = await db.getFirstAsync(
      `SELECT * FROM budget WHERE user_id = ? AND start_date = ?`,
      [userId, startDate.toISOString()]
    ) as any;

    if (existing) {
      await db.runAsync(
        `UPDATE budget SET weekly_limit = ?, updated_at = ? WHERE id = ?`,
        [weeklyLimit, now, existing.id]
      );
      return await this.getCurrentBudget(userId, date);
    }

    await db.runAsync(
      `INSERT INTO budget (id, user_id, weekly_limit, start_date, end_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, weeklyLimit, startDate.toISOString(), endDate.toISOString(), now, now]
    );

    const budget = await db.getFirstAsync('SELECT * FROM budget WHERE id = ?', [id]);
    return this.formatBudget(budget, userId);
  },

  // Get current budget for a week
  async getCurrentBudget(userId: string, date: Date = new Date()): Promise<Budget> {
    const db = getDatabase();
    const startDate = startOfWeek(date);

    let budget = await db.getFirstAsync(
      `SELECT * FROM budget WHERE user_id = ? AND start_date = ?`,
      [userId, startDate.toISOString()]
    );

    if (!budget) {
      // Create default budget if not exists
      return await this.setWeeklyBudget(userId, 500, date);
    }

    return await this.formatBudget(budget, userId);
  },

  // Get budget with spending info
  async getBudgetStatus(userId: string, date: Date = new Date()): Promise<Budget> {
    const budget = await this.getCurrentBudget(userId, date);
    const weeklyExpenses = await expenseService.getWeeklyExpenses(userId, date);
    const spent = weeklyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    return {
      ...budget,
      spent,
      remaining: Math.max(0, budget.weeklyLimit - spent),
    };
  },

  // Check if budget is exceeded
  async isBudgetExceeded(userId: string, date: Date = new Date()): Promise<boolean> {
    const budget = await this.getBudgetStatus(userId, date);
    return budget.spent > budget.weeklyLimit;
  },

  // Get budget threshold percentage (e.g., 80% spent)
  async getBudgetPercentage(userId: string, date: Date = new Date()): Promise<number> {
    const budget = await this.getBudgetStatus(userId, date);
    return (budget.spent / budget.weeklyLimit) * 100;
  },

  // Check if user is nearing budget limit
  async isNearingBudget(userId: string, threshold: number = 0.8, date: Date = new Date()): Promise<boolean> {
    const percentage = await this.getBudgetPercentage(userId, date);
    return percentage >= threshold * 100;
  },

  // Get budget history
  async getBudgetHistory(userId: string, weeks: number = 4): Promise<Budget[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM budget WHERE user_id = ? ORDER BY start_date DESC LIMIT ?`,
      [userId, weeks]
    );

    const budgets = [];
    for (const row of result) {
      const budget = await this.formatBudget(row, userId);
      budgets.push(budget);
    }

    return budgets;
  },

  // Get spending vs budget for current week
  async getSpendingVsBudget(userId: string, date: Date = new Date()): Promise<{
    spent: number;
    limit: number;
    remaining: number;
    percentage: number;
  }> {
    const budget = await this.getBudgetStatus(userId, date);
    const percentage = (budget.spent / budget.weeklyLimit) * 100;

    return {
      spent: budget.spent,
      limit: budget.weeklyLimit,
      remaining: budget.remaining,
      percentage: Math.min(100, percentage),
    };
  },

  // Format budget response
  async formatBudget(row: any, userId: string): Promise<Budget> {
    const budget: Budget = {
      id: row.id,
      weeklyLimit: row.weekly_limit,
      startDate: new Date(row.start_date),
      endDate: new Date(row.end_date),
      spent: 0,
      remaining: row.weekly_limit,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };

    const weeklyExpenses = await expenseService.getWeeklyExpenses(userId, new Date(row.start_date));
    const spent = weeklyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    budget.spent = spent;
    budget.remaining = Math.max(0, budget.weeklyLimit - spent);

    return budget;
  },
};

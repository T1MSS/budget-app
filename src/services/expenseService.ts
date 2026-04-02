import { getDatabase } from './database';
import { Expense, ExpenseSummary, ExpenseCategory } from '@types/index';
import { v4 as uuidv4 } from 'uuid';
import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';

export const expenseService = {
  // Create a new expense
  async addExpense(
    userId: string,
    amount: number,
    category: ExpenseCategory,
    description: string,
    date: Date = new Date()
  ): Promise<Expense> {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO expenses (id, user_id, amount, category, description, date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, amount, category, description, date.toISOString(), now, now]
    );

    return {
      id,
      amount,
      category,
      description,
      date,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };
  },

  // Get all expenses for a user
  async getExpenses(userId: string): Promise<Expense[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC`,
      [userId]
    );
    return result.map((row: any) => ({
      id: row.id,
      amount: row.amount,
      category: row.category,
      description: row.description,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get weekly expenses
  async getWeeklyExpenses(userId: string, date: Date = new Date()): Promise<Expense[]> {
    const db = getDatabase();
    const start = startOfWeek(date);
    const end = endOfWeek(date);

    const result = await db.getAllAsync(
      `SELECT * FROM expenses 
       WHERE user_id = ? AND date >= ? AND date <= ?
       ORDER BY date DESC`,
      [userId, start.toISOString(), end.toISOString()]
    );

    return result.map((row: any) => ({
      id: row.id,
      amount: row.amount,
      category: row.category,
      description: row.description,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get expenses for specific date range
  async getExpensesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Expense[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM expenses 
       WHERE user_id = ? AND date >= ? AND date <= ?
       ORDER BY date DESC`,
      [userId, startDate.toISOString(), endDate.toISOString()]
    );

    return result.map((row: any) => ({
      id: row.id,
      amount: row.amount,
      category: row.category,
      description: row.description,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get weekly summary
  async getWeeklySummary(userId: string, date: Date = new Date()): Promise<ExpenseSummary> {
    const expenses = await this.getWeeklyExpenses(userId, date);

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const byCategory: Record<ExpenseCategory, number> = {
      food: 0,
      transportation: 0,
      entertainment: 0,
      utilities: 0,
      healthcare: 0,
      shopping: 0,
      education: 0,
      other: 0,
    };

    expenses.forEach((expense) => {
      byCategory[expense.category] += expense.amount;
    });

    return {
      total,
      byCategory,
      count: expenses.length,
      period: 'week',
    };
  },

  // Get category breakdown
  async getCategoryBreakdown(userId: string, date: Date = new Date()): Promise<Record<ExpenseCategory, number>> {
    const db = getDatabase();
    const start = startOfWeek(date);
    const end = endOfWeek(date);

    const result = await db.getAllAsync(
      `SELECT category, SUM(amount) as total FROM expenses 
       WHERE user_id = ? AND date >= ? AND date <= ?
       GROUP BY category`,
      [userId, start.toISOString(), end.toISOString()]
    );

    const breakdown: Record<ExpenseCategory, number> = {
      food: 0,
      transportation: 0,
      entertainment: 0,
      utilities: 0,
      healthcare: 0,
      shopping: 0,
      education: 0,
      other: 0,
    };

    result.forEach((row: any) => {
      breakdown[row.category as ExpenseCategory] = row.total;
    });

    return breakdown;
  },

  // Update expense
  async updateExpense(
    id: string,
    amount?: number,
    category?: ExpenseCategory,
    description?: string,
    date?: Date
  ): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const updates: string[] = ['updated_at = ?'];
    const values: any[] = [now];

    if (amount !== undefined) {
      updates.push('amount = ?');
      values.push(amount);
    }
    if (category) {
      updates.push('category = ?');
      values.push(category);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (date) {
      updates.push('date = ?');
      values.push(date.toISOString());
    }

    values.push(id);

    await db.runAsync(
      `UPDATE expenses SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
  },

  // Delete expense
  async deleteExpense(id: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
  },

  // Get spending trends
  async getSpendingTrends(userId: string, weeks: number = 4): Promise<any[]> {
    const db = getDatabase();
    const data: any[] = [];

    for (let i = weeks - 1; i >= 0; i--) {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() - i * 7);
      const startDate = startOfWeek(endDate);
      const weekEnd = endOfWeek(endDate);

      const result = await db.getFirstAsync(
        `SELECT SUM(amount) as total FROM expenses 
         WHERE user_id = ? AND date >= ? AND date <= ?`,
        [userId, startDate.toISOString(), weekEnd.toISOString()]
      );

      data.push({
        week: `Week ${weeks - i}`,
        total: result?.total || 0,
        date: startDate,
      });
    }

    return data;
  },
};

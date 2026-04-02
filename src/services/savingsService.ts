import { getDatabase } from './database';
import { SavingsGoal } from '@types';
import { v4 as uuidv4 } from 'uuid';

export const savingsService = {
  // Create a new savings goal
  async createGoal(
    userId: string,
    title: string,
    targetAmount: number,
    priority: 'short-term' | 'long-term',
    dueDate?: Date,
    description?: string
  ): Promise<SavingsGoal> {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO savings_goals (id, user_id, title, target_amount, current_amount, due_date, priority, description, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, title, targetAmount, 0, dueDate?.toISOString() || null, priority, description || null, now, now]
    );

    return {
      id,
      title,
      targetAmount,
      currentAmount: 0,
      dueDate,
      priority,
      description,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };
  },

  // Get all savings goals for a user
  async getGoals(userId: string): Promise<SavingsGoal[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM savings_goals WHERE user_id = ? ORDER BY priority DESC, created_at DESC`,
      [userId]
    );

    return result.map((row: any) => ({
      id: row.id,
      title: row.title,
      targetAmount: row.target_amount,
      currentAmount: row.current_amount,
      dueDate: row.due_date ? new Date(row.due_date) : undefined,
      priority: row.priority,
      description: row.description,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get active savings goals (not completed)
  async getActiveGoals(userId: string): Promise<SavingsGoal[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM savings_goals 
       WHERE user_id = ? AND current_amount < target_amount
       ORDER BY priority DESC, created_at DESC`,
      [userId]
    );

    return result.map((row: any) => ({
      id: row.id,
      title: row.title,
      targetAmount: row.target_amount,
      currentAmount: row.current_amount,
      dueDate: row.due_date ? new Date(row.due_date) : undefined,
      priority: row.priority,
      description: row.description,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Add amount to savings goal
  async addToGoal(goalId: string, amount: number): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();

    const goal = await db.getFirstAsync(
      `SELECT current_amount FROM savings_goals WHERE id = ?`,
      [goalId]
    ) as any;

    if (goal) {
      const newAmount = goal.current_amount + amount;
      await db.runAsync(
        `UPDATE savings_goals SET current_amount = ?, updated_at = ? WHERE id = ?`,
        [newAmount, now, goalId]
      );
    }
  },

  // Update goal progress
  async updateGoalProgress(goalId: string, amount: number): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE savings_goals SET current_amount = ?, updated_at = ? WHERE id = ?`,
      [amount, now, goalId]
    );
  },

  // Get goal progress percentage
  async getGoalProgress(goalId: string): Promise<number> {
    const db = getDatabase();
    const goal = await db.getFirstAsync(
      `SELECT current_amount, target_amount FROM savings_goals WHERE id = ?`,
      [goalId]
    ) as any;

    if (!goal) return 0;
    return (goal.current_amount / goal.target_amount) * 100;
  },

  // Get total savings across all goals
  async getTotalSavings(userId: string): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync(
      `SELECT SUM(current_amount) as total FROM savings_goals WHERE user_id = ?`,
      [userId]
    ) as any;

    return result?.total || 0;
  },

  // Calculate suggested weekly savings
  async calculateSuggestedSavings(userId: string, availableAmount: number): Promise<number> {
    const goals = await this.getActiveGoals(userId);
    if (goals.length === 0) return 0;

    const totalNeeded = goals.reduce((sum, goal) => sum + (goal.targetAmount - goal.currentAmount), 0);
    const weeksRemaining = goals.reduce((min, goal) => {
      if (!goal.dueDate) return min;
      const weeks = Math.ceil((goal.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 7));
      return Math.min(min, Math.max(1, weeks));
    }, 52);

    const suggestedPerWeek = Math.min(availableAmount, Math.ceil(totalNeeded / weeksRemaining));
    return Math.max(0, suggestedPerWeek);
  },

  // Get savings summary
  async getSavingsSummary(userId: string): Promise<{
    totalSavings: number;
    goalsCount: number;
    activeGoalsCount: number;
    completedGoalsCount: number;
    totalTargeted: number;
  }> {
    const db = getDatabase();
    const goals = await this.getGoals(userId);
    const activeGoals = await this.getActiveGoals(userId);
    const totalSavings = await this.getTotalSavings(userId);

    const totalTargeted = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);

    return {
      totalSavings,
      goalsCount: goals.length,
      activeGoalsCount: activeGoals.length,
      completedGoalsCount: goals.length - activeGoals.length,
      totalTargeted,
    };
  },

  // Allocate remaining budget to savings
  async allocateToGoal(goalId: string, amount: number): Promise<void> {
    await this.addToGoal(goalId, amount);
  },

  // Update goal
  async updateGoal(
    goalId: string,
    title?: string,
    targetAmount?: number,
    priority?: 'short-term' | 'long-term',
    description?: string
  ): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const updates: string[] = ['updated_at = ?'];
    const values: any[] = [now];

    if (title) {
      updates.push('title = ?');
      values.push(title);
    }
    if (targetAmount) {
      updates.push('target_amount = ?');
      values.push(targetAmount);
    }
    if (priority) {
      updates.push('priority = ?');
      values.push(priority);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }

    values.push(goalId);

    await db.runAsync(
      `UPDATE savings_goals SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
  },

  // Delete goal
  async deleteGoal(goalId: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync('DELETE FROM savings_goals WHERE id = ?', [goalId]);
  },
};

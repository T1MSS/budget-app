import { getDatabase } from './database';
import { Bill } from '@types';
import { v4 as uuidv4 } from 'uuid';
import { differenceInDays } from 'date-fns';

export const billService = {
  // Add a new bill
  async addBill(
    userId: string,
    name: string,
    amount: number,
    dueDate: Date,
    category: string,
    reminderDaysBefore: number = 3,
    description?: string
  ): Promise<Bill> {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO bills (id, user_id, name, amount, due_date, category, reminder_days_before, description, is_paid, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, name, amount, dueDate.toISOString(), category, reminderDaysBefore, description || null, false, now, now]
    );

    return {
      id,
      name,
      amount,
      dueDate,
      category: category as any,
      isPaid: false,
      description,
      reminderDaysBefore,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };
  },

  // Get all bills for a user
  async getBills(userId: string): Promise<Bill[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM bills WHERE user_id = ? ORDER BY due_date ASC`,
      [userId]
    );

    return result.map((row: any) => ({
      id: row.id,
      name: row.name,
      amount: row.amount,
      dueDate: new Date(row.due_date),
      category: row.category,
      isPaid: row.is_paid === 1,
      description: row.description,
      reminderDaysBefore: row.reminder_days_before,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get upcoming bills
  async getUpcomingBills(userId: string, daysAhead: number = 30): Promise<Bill[]> {
    const db = getDatabase();
    const today = new Date();
    const future = new Date();
    future.setDate(future.getDate() + daysAhead);

    const result = await db.getAllAsync(
      `SELECT * FROM bills 
       WHERE user_id = ? AND due_date >= ? AND due_date <= ? AND is_paid = 0
       ORDER BY due_date ASC`,
      [userId, today.toISOString(), future.toISOString()]
    );

    return result.map((row: any) => ({
      id: row.id,
      name: row.name,
      amount: row.amount,
      dueDate: new Date(row.due_date),
      category: row.category,
      isPaid: row.is_paid === 1,
      description: row.description,
      reminderDaysBefore: row.reminder_days_before,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get bills needing reminders
  async getBillsNeedingReminders(userId: string): Promise<Bill[]> {
    const db = getDatabase();
    const bills = await this.getUpcomingBills(userId, 30);
    const now = new Date();

    return bills.filter((bill) => {
      const daysUntilDue = differenceInDays(bill.dueDate, now);
      return daysUntilDue <= (bill.reminderDaysBefore || 3) && daysUntilDue > 0;
    });
  },

  // Mark bill as paid
  async markBillAsPaid(billId: string): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE bills SET is_paid = 1, updated_at = ? WHERE id = ?`,
      [now, billId]
    );
  },

  // Mark bill as unpaid
  async markBillAsUnpaid(billId: string): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE bills SET is_paid = 0, updated_at = ? WHERE id = ?`,
      [now, billId]
    );
  },

  // Get paid bills
  async getPaidBills(userId: string): Promise<Bill[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM bills WHERE user_id = ? AND is_paid = 1 ORDER BY due_date DESC`,
      [userId]
    );

    return result.map((row: any) => ({
      id: row.id,
      name: row.name,
      amount: row.amount,
      dueDate: new Date(row.due_date),
      category: row.category,
      isPaid: row.is_paid === 1,
      description: row.description,
      reminderDaysBefore: row.reminder_days_before,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get unpaid bills
  async getUnpaidBills(userId: string): Promise<Bill[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM bills WHERE user_id = ? AND is_paid = 0 ORDER BY due_date ASC`,
      [userId]
    );

    return result.map((row: any) => ({
      id: row.id,
      name: row.name,
      amount: row.amount,
      dueDate: new Date(row.due_date),
      category: row.category,
      isPaid: row.is_paid === 1,
      description: row.description,
      reminderDaysBefore: row.reminder_days_before,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  },

  // Get total bills for a period
  async getTotalBills(userId: string, startDate: Date, endDate: Date): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync(
      `SELECT SUM(amount) as total FROM bills 
       WHERE user_id = ? AND due_date >= ? AND due_date <= ?`,
      [userId, startDate.toISOString(), endDate.toISOString()]
    ) as any;

    return result?.total || 0;
  },

  // Get bills summary
  async getBillsSummary(userId: string): Promise<{
    totalUnpaid: number;
    totalPaid: number;
    upcomingCount: number;
    overdueCount: number;
  }> {
    const db = getDatabase();
    const unpaid = await this.getUnpaidBills(userId);
    const paid = await this.getPaidBills(userId);
    const upcoming = await this.getUpcomingBills(userId, 7);

    const now = new Date();
    const overdue = unpaid.filter((bill) => bill.dueDate < now);

    const totalUnpaid = unpaid.reduce((sum, bill) => sum + bill.amount, 0);
    const totalPaid = paid.reduce((sum, bill) => sum + bill.amount, 0);

    return {
      totalUnpaid,
      totalPaid,
      upcomingCount: upcoming.length,
      overdueCount: overdue.length,
    };
  },

  // Update bill
  async updateBill(
    billId: string,
    name?: string,
    amount?: number,
    dueDate?: Date,
    category?: string,
    description?: string,
    reminderDaysBefore?: number
  ): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const updates: string[] = ['updated_at = ?'];
    const values: any[] = [now];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (amount !== undefined) {
      updates.push('amount = ?');
      values.push(amount);
    }
    if (dueDate) {
      updates.push('due_date = ?');
      values.push(dueDate.toISOString());
    }
    if (category) {
      updates.push('category = ?');
      values.push(category);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (reminderDaysBefore !== undefined) {
      updates.push('reminder_days_before = ?');
      values.push(reminderDaysBefore);
    }

    values.push(billId);

    await db.runAsync(
      `UPDATE bills SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
  },

  // Delete bill
  async deleteBill(billId: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync('DELETE FROM bills WHERE id = ?', [billId]);
  },
};

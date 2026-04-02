import * as Notifications from 'expo-notifications';
import { getDatabase } from './database';
import { billService } from './billService';
import { budgetService } from './budgetService';
import { v4 as uuidv4 } from 'uuid';
import { differenceInDays } from 'date-fns';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  // Request permissions
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  },

  // Send immediate notification
  async sendNotification(title: string, body: string, data?: any): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
          badge: 1,
        },
        trigger: null, // Send immediately
      });
      return notificationId;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },

  // Schedule notification for later
  async scheduleNotification(
    title: string,
    body: string,
    date: Date,
    data?: any
  ): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
          badge: 1,
        },
        trigger: {
          date: date as Date,
        },
      });
      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  },

  // Check and schedule bill reminders
  async checkAndScheduleBillReminders(userId: string): Promise<void> {
    try {
      const bills = await billService.getBillsNeedingReminders(userId);

      for (const bill of bills) {
        const daysUntilDue = differenceInDays(bill.dueDate, new Date());
        const reminderDays = bill.reminderDaysBefore || 3;

        if (daysUntilDue <= reminderDays && daysUntilDue > 0 && !bill.isPaid) {
          const title = `💳 Bill Reminder: ${bill.name}`;
          const body = `$${bill.amount.toFixed(2)} due in ${daysUntilDue} day(s)`;

          const notificationId = await this.sendNotification(title, body, {
            billId: bill.id,
            billName: bill.name,
          });

          await this.saveNotification(userId, bill.id, notificationId, title, body);
        }
      }
    } catch (error) {
      console.error('Error checking bill reminders:', error);
    }
  },

  // Check and send budget alerts
  async checkAndSendBudgetAlert(userId: string): Promise<void> {
    try {
      const isNearing = await budgetService.isNearingBudget(userId, 0.8);
      const isExceeded = await budgetService.isBudgetExceeded(userId);
      const budget = await budgetService.getBudgetStatus(userId);

      if (isExceeded) {
        await this.sendNotification(
          '⚠️ Budget Exceeded',
          `You have exceeded your weekly budget by $${(budget.spent - budget.weeklyLimit).toFixed(2)}`
        );
      } else if (isNearing) {
        const percentage = await budgetService.getBudgetPercentage(userId);
        await this.sendNotification(
          '🔔 Budget Alert',
          `You are at ${percentage.toFixed(0)}% of your budget. Only $${budget.remaining.toFixed(2)} remaining.`
        );
      }
    } catch (error) {
      console.error('Error checking budget alerts:', error);
    }
  },

  // Send weekly summary notification
  async sendWeeklySummary(userId: string, summary: string): Promise<void> {
    try {
      await this.sendNotification(
        '📊 Your Weekly Financial Summary',
        'Tap to view your detailed weekly report',
        { summary }
      );
    } catch (error) {
      console.error('Error sending weekly summary:', error);
    }
  },

  // Save notification to database
  async saveNotification(
    userId: string,
    billId: string | null,
    notificationId: string,
    title: string,
    body: string
  ): Promise<void> {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    try {
      await db.runAsync(
        `INSERT INTO notifications (id, user_id, bill_id, type, title, body, is_sent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, userId, billId, 'bill_reminder', title, body, 1, now]
      );
    } catch (error) {
      console.error('Error saving notification:', error);
    }
  },

  // Cancel scheduled notification
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  },

  // Get pending notifications
  async getPendingNotifications(): Promise<any[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting pending notifications:', error);
      return [];
    }
  },

  // Setup notification listener
  // eslint-disable-next-line no-unused-vars
  setupNotificationListener(onNotification: (notification: Notifications.Notification) => void): () => void {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      onNotification(response.notification);
    });

    return () => subscription.remove();
  },

  // Setup background notification listener
  setupBackgroundNotificationListener(): void {
    Notifications.addNotificationResponseReceivedListener((response) => {
      const { billId } = response.notification.request.content.data;
      if (billId) {
        // Handle bill notification tap (navigate to bills screen)
        console.log('Bill notification tapped, showing bill details for:', billId);
      }
    });
  },

  // Schedule daily check for reminders
  async scheduleDailyReminders(userId: string): Promise<void> {
    // This should run once per day at a specific time
    // In a real app, you'd use a background task manager
    try {
      // Check bill reminders
      await this.checkAndScheduleBillReminders(userId);

      // Check budget alerts
      await this.checkAndSendBudgetAlert(userId);

      console.log('Daily reminders scheduled successfully');
    } catch (error) {
      console.error('Error scheduling daily reminders:', error);
    }
  },
};

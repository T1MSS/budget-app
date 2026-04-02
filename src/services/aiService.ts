import { getDatabase } from './database';
import { AIInsight, SpendingPattern } from '@types/index';
import { v4 as uuidv4 } from 'uuid';
import { expenseService } from './expenseService';
import { budgetService } from './budgetService';
import { billService } from './billService';
import { savingsService } from './savingsService';

export const aiService = {
  // Generate spending patterns analysis
  async analyzeSpendingPatterns(userId: string): Promise<SpendingPattern[]> {
    const breakdown = await expenseService.getCategoryBreakdown(userId);
    const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

    const patterns: SpendingPattern[] = Object.entries(breakdown).map(([category, amount]) => ({
      category: category as any,
      totalSpent: amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
      trend: this.calculateTrend(amount, total),
      weekOverWeek: 0,
    }));

    return patterns.sort((a, b) => b.totalSpent - a.totalSpent);
  },

  // Calculate spending trend
  calculateTrend(current: number, average: number): 'increasing' | 'decreasing' | 'stable' {
    const threshold = average * 0.1;
    if (current > average + threshold) return 'increasing';
    if (current < average - threshold) return 'decreasing';
    return 'stable';
  },

  // Generate AI insights
  async generateInsights(userId: string): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    try {
      // Check budget status
      const budgetStatus = await budgetService.getBudgetStatus(userId);
      const percentage = (budgetStatus.spent / budgetStatus.weeklyLimit) * 100;

      if (percentage >= 100) {
        insights.push({
          id: uuidv4(),
          type: 'budget-warning',
          title: '⚠️ Budget Exceeded',
          message: `You have exceeded your weekly budget by $${(budgetStatus.spent - budgetStatus.weeklyLimit).toFixed(2)}. Consider reviewing your recent expenses.`,
          actionable: true,
          suggestedAction: 'Review and categorize expenses to find areas to cut back',
          severity: 'critical',
          generatedAt: new Date(),
        });
      } else if (percentage >= 80) {
        insights.push({
          id: uuidv4(),
          type: 'budget-warning',
          title: '🔔 Nearing Budget Limit',
          message: `You are at ${percentage.toFixed(0)}% of your weekly budget. Only $${budgetStatus.remaining.toFixed(2)} remaining.`,
          actionable: true,
          suggestedAction: 'Be cautious with spending for the rest of the week',
          severity: 'warning',
          generatedAt: new Date(),
        });
      }

      // Analyze spending patterns
      const patterns = await this.analyzeSpendingPatterns(userId);
      const topCategory = patterns[0];

      if (topCategory && topCategory.totalSpent > 0) {
        if (topCategory.percentage > 40) {
          insights.push({
            id: uuidv4(),
            type: 'spending-pattern',
            title: `💡 High ${topCategory.category} Spending`,
            message: `${topCategory.category} accounts for ${topCategory.percentage.toFixed(0)}% of your weekly spending. This is quite high.`,
            actionable: true,
            suggestedAction: `Try to reduce ${topCategory.category} expenses by planning better or finding alternatives`,
            severity: 'warning',
            generatedAt: new Date(),
          });
        }
      }

      // Check upcoming bills
      const billsSummary = await billService.getBillsSummary(userId);
      if (billsSummary.overdueCount > 0) {
        insights.push({
          id: uuidv4(),
          type: 'budget-warning',
          title: '❌ Overdue Bills',
          message: `You have ${billsSummary.overdueCount} overdue bill(s) totaling $${billsSummary.totalUnpaid.toFixed(2)}. Please pay them as soon as possible.`,
          actionable: true,
          suggestedAction: 'Mark bills as paid after payment',
          severity: 'critical',
          generatedAt: new Date(),
        });
      }

      // Savings recommendations
      const budget = await budgetService.getBudgetStatus(userId);
      if (budget.remaining > 50) {
        const savingsSummary = await savingsService.getSavingsSummary(userId);
        if (savingsSummary.activeGoalsCount > 0) {
          const suggestedSavings = await savingsService.calculateSuggestedSavings(userId, budget.remaining);
          if (suggestedSavings > 0) {
            insights.push({
              id: uuidv4(),
              type: 'savings-recommendation',
              title: '💰 Savings Opportunity',
              message: `You have $${budget.remaining.toFixed(2)} remaining this week. Consider saving $${suggestedSavings.toFixed(2)} towards your goals.`,
              actionable: true,
              suggestedAction: `Allocate funds to savings goal "${savingsSummary.goalsCount > 0 ? 'Your Goal' : 'Create one'}"`,
              severity: 'info',
              generatedAt: new Date(),
            });
          }
        }
      }

      // Expense reduction suggestions
      if (patterns.length > 1) {
        const topExpenses = patterns.slice(0, 2);
        const suggestion = this.generateExpenseReduction(topExpenses);
        if (suggestion) {
          insights.push(suggestion);
        }
      }
    } catch (error) {
      console.error('Error generating insights:', error);
    }

    return insights;
  },

  // Generate expense reduction suggestions
  generateExpenseReduction(topCategories: SpendingPattern[]): AIInsight | null {
    const combined = topCategories.reduce((sum, cat) => sum + cat.totalSpent, 0);

    if (combined === 0) return null;

    return {
      id: uuidv4(),
      type: 'expense-reduction',
      title: '💡 Ways to Save Money',
      message: `Your top spending categories are ${topCategories.map((c) => c.category).join(' and ')}. Try meal planning, using public transport, or canceling unused subscriptions.`,
      actionable: true,
      suggestedAction: 'Set stricter limits on these categories next week',
      severity: 'info',
      generatedAt: new Date(),
    };
  },

  // Save insight to database
  async saveInsight(userId: string, insight: AIInsight): Promise<void> {
    const db = getDatabase();

    await db.runAsync(
      `INSERT INTO ai_insights (id, user_id, type, title, message, actionable, suggested_action, severity, generated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        insight.id,
        userId,
        insight.type,
        insight.title,
        insight.message,
        insight.actionable ? 1 : 0,
        insight.suggestedAction || null,
        insight.severity,
        insight.generatedAt.toISOString(),
      ]
    );
  },

  // Get insights for user
  async getInsights(userId: string, limit: number = 10): Promise<AIInsight[]> {
    const db = getDatabase();
    const result = await db.getAllAsync(
      `SELECT * FROM ai_insights 
       WHERE user_id = ? 
       ORDER BY generated_at DESC 
       LIMIT ?`,
      [userId, limit]
    );

    return result.map((row: any) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      message: row.message,
      actionable: row.actionable === 1,
      suggestedAction: row.suggested_action,
      severity: row.severity,
      generatedAt: new Date(row.generated_at),
    }));
  },

  // Generate weekly summary
  async generateWeeklySummary(userId: string): Promise<string> {
    const expenses = await expenseService.getWeeklySummary(userId);
    const budget = await budgetService.getBudgetStatus(userId);
    const savings = await savingsService.getSavingsSummary(userId);
    const bills = await billService.getBillsSummary(userId);

    const summary = `
Weekly Financial Summary:
- Total Expenses: $${expenses.total.toFixed(2)}
- Budget Limit: $${budget.weeklyLimit.toFixed(2)}
- Remaining Budget: $${budget.remaining.toFixed(2)}
- Total Saved: $${savings.totalSavings.toFixed(2)}
- Active Savings Goals: ${savings.activeGoalsCount}
- Upcoming Bills: ${bills.upcomingCount}
- Overdue Bills: ${bills.overdueCount}

Top Spending Categories:
${Object.entries(expenses.byCategory)
  .filter(([_, amount]) => amount > 0)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3)
  .map(([category, amount]) => `- ${category}: $${amount.toFixed(2)}`)
  .join('\n')}
    `;

    return summary.trim();
  },

  // Get spending comparison (week over week)
  async getSpendingComparison(userId: string): Promise<{ currentWeek: number; previousWeek: number; change: number }> {
    const trends = await expenseService.getSpendingTrends(userId, 2);
    const currentWeek = trends[1]?.total || 0;
    const previousWeek = trends[0]?.total || 0;
    const change = ((currentWeek - previousWeek) / (previousWeek || 1)) * 100;

    return {
      currentWeek,
      previousWeek,
      change,
    };
  },
};

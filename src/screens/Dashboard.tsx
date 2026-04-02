import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@store/index';
import { PieChart } from 'react-native-chart-kit';
import Ionicons from '@expo/vector-icons/Ionicons';
import { expenseService } from '@services/expenseService';
import { budgetService } from '@services/budgetService';
import { billService } from '@services/billService';
import { savingsService } from '@services/savingsService';
import { aiService } from '@services/aiService';
import { setExpenses } from '@store/slices/expenseSlice';
import { setBudget } from '@store/slices/budgetSlice';
import { setBills } from '@store/slices/billSlice';
import { setGoals } from '@store/slices/savingsSlice';
import { setInsights, setPatterns } from '@store/slices/insightSlice';

const { width } = Dimensions.get('window');

const DashboardScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [loading, setLoading] = useState(true);
  const [userId] = useState('default-user');

  const expenses = useSelector((state: RootState) => state.expenses);
  const budget = useSelector((state: RootState) => state.budget);
  const bills = useSelector((state: RootState) => state.bills);
  const savings = useSelector((state: RootState) => state.savings);
  const insights = useSelector((state: RootState) => state.insights);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const now = new Date();

      // Load expenses
      const weeklyExpenses = await expenseService.getWeeklyExpenses(userId, now);
      dispatch(setExpenses(weeklyExpenses));

      // Load budget
      const budgetStatus = await budgetService.getBudgetStatus(userId, now);
      dispatch(
        setBudget({
          budget: budgetStatus,
          spent: budgetStatus.spent,
          remaining: budgetStatus.remaining,
          percentage: (budgetStatus.spent / budgetStatus.weeklyLimit) * 100,
        })
      );

      // Load bills
      const upcomingBills = await billService.getUpcomingBills(userId, 30);
      dispatch(setBills(upcomingBills));

      // Load savings goals
      const goals = await savingsService.getActiveGoals(userId);
      dispatch(setGoals(goals));

      // Load insights
      const aiInsights = await aiService.generateInsights(userId);
      dispatch(setInsights(aiInsights));

      // Load patterns
      const patterns = await aiService.analyzeSpendingPatterns(userId);
      dispatch(setPatterns(patterns));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const chartData = {
    labels: Object.keys(expenses.expenses.reduce((acc: any, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + 1;
      return acc;
    }, {})),
    datasets: [
      {
        data: Object.values(expenses.expenses.reduce((acc: any, exp) => {
          acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
          return acc;
        }, {})),
      },
    ],
  };

  const categoryColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back! 👋</Text>
        <Text style={styles.subGreeting}>Here's your financial overview</Text>
      </View>

      {/* Budget Overview */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Weekly Budget</Text>
          <Ionicons name="wallet" size={24} color="#007AFF" />
        </View>
        <View style={styles.budgetContainer}>
          <View style={styles.budgetRow}>
            <Text style={styles.label}>Spent:</Text>
            <Text style={styles.amount}>${budget.spent.toFixed(2)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.label}>Budget:</Text>
            <Text style={styles.amount}>${budget.budget?.weeklyLimit.toFixed(2)}</Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.label}>Remaining:</Text>
            <Text style={[styles.amount, { color: budget.remaining > 0 ? '#4CAF50' : '#FF6B6B' }]}>
              ${budget.remaining.toFixed(2)}
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  width: `${Math.min(budget.percentage, 100)}%`,
                  backgroundColor: budget.percentage > 100 ? '#FF6B6B' : budget.percentage > 80 ? '#FFA500' : '#4CAF50',
                },
              ]}
            />
          </View>
          <Text style={styles.percentageText}>{budget.percentage.toFixed(0)}% spent</Text>
        </View>
      </View>

      {/* Savings Goals */}
      {savings.goals.length > 0 && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Savings Goals</Text>
            <Ionicons name="trending-up" size={24} color="#4CAF50" />
          </View>
          {savings.goals.slice(0, 2).map((goal) => (
            <View key={goal.id} style={styles.goalRow}>
              <View>
                <Text style={styles.goalTitle}>{goal.title}</Text>
                <Text style={styles.goalAmount}>
                  ${goal.currentAmount.toFixed(2)} / ${goal.targetAmount.toFixed(2)}
                </Text>
              </View>
              <Text style={styles.percentage}>
                {((goal.currentAmount / goal.targetAmount) * 100).toFixed(0)}%
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Upcoming Bills */}
      {bills.upcomingBills.length > 0 && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Upcoming Bills</Text>
            <Ionicons name="calendar" size={24} color="#FF6B6B" />
          </View>
          {bills.upcomingBills.slice(0, 3).map((bill) => (
            <View key={bill.id} style={styles.billRow}>
              <View>
                <Text style={styles.billName}>{bill.name}</Text>
                <Text style={styles.billDate}>{new Date(bill.dueDate).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.billAmount}>${bill.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Expense Breakdown */}
      {expenses.expenses.length > 0 && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Expense Breakdown</Text>
            <Ionicons name="pie-chart" size={24} color="#9C27B0" />
          </View>
          <View style={styles.chartContainer}>
            <PieChart
              data={chartData as any}
              width={width - 40}
              height={200}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                color: () => categoryColors[Math.floor(Math.random() * categoryColors.length)],
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        </View>
      )}

      {/* AI Insights */}
      {insights.insights.length > 0 && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>AI Insights</Text>
            <Ionicons name="sparkles" size={24} color="#FFB300" />
          </View>
          {insights.insights.slice(0, 2).map((insight) => (
            <View key={insight.id} style={[styles.insightRow, { borderLeftColor: getSeverityColor(insight.severity), borderLeftWidth: 4 }]}>
              <Text style={styles.insightTitle}>{insight.title}</Text>
              <Text style={styles.insightMessage}>{insight.message}</Text>
              {insight.suggestedAction && (
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>{insight.suggestedAction}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'critical':
      return '#FF6B6B';
    case 'warning':
      return '#FFA500';
    default:
      return '#4CAF50';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    marginBottom: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  subGreeting: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  budgetContainer: {
    gap: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  goalAmount: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  percentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  billName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  billDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  billAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  chartContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  insightRow: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  insightMessage: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
});

export default DashboardScreen;

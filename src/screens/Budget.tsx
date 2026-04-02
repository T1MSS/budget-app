import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, TextInput, Modal, Alert, RefreshControl } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@store/index';
import Ionicons from '@expo/vector-icons/Ionicons';
import { budgetService } from '@services/budgetService';
import { setBudget } from '@store/slices/budgetSlice';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const BudgetScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [userId] = useState('default-user');
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [history, setHistory] = useState<any[]>([]);

  const budget = useSelector((state: RootState) => state.budget);

  useEffect(() => {
    loadBudgetData();
  }, []);

  const loadBudgetData = async () => {
    try {
      const budgetStatus = await budgetService.getBudgetStatus(userId);
      const budgetHistory = await budgetService.getBudgetHistory(userId, 4);
      
      dispatch(
        setBudget({
          budget: budgetStatus,
          spent: budgetStatus.spent,
          remaining: budgetStatus.remaining,
          percentage: (budgetStatus.spent / budgetStatus.weeklyLimit) * 100,
        })
      );
      
      setHistory(budgetHistory);
      setBudgetInput(budgetStatus.weeklyLimit.toString());
    } catch (error) {
      console.error('Error loading budget:', error);
      Alert.alert('Error', 'Failed to load budget');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBudgetData();
    setRefreshing(false);
  };

  const handleSetBudget = async () => {
    const amount = parseFloat(budgetInput);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      await budgetService.setWeeklyBudget(userId, amount);
      await loadBudgetData();
      setModalVisible(false);
      Alert.alert('Success', 'Budget updated successfully');
    } catch (error) {
      console.error('Error setting budget:', error);
      Alert.alert('Error', 'Failed to set budget');
    }
  };

  const chartData = {
    labels: history.map((_, i) => `Week ${i + 1}`),
    datasets: [
      {
        data: history.map((b) => b.spent),
        color: () => '#FF6B6B',
        label: 'Spent',
      },
      {
        data: history.map((b) => b.weeklyLimit),
        color: () => '#4CAF50',
        label: 'Budget',
      },
    ],
  };

  const status = {
    exceeded: budget.spent > (budget.budget?.weeklyLimit || 0),
    nearing: budget.percentage >= 80,
    good: budget.percentage < 50,
  };

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {/* Status Card */}
        <View style={[styles.statusCard, status.exceeded && styles.statusCardExceeded, status.nearing && styles.statusCardWarning]}>
          <Text style={styles.statusLabel}>
            {status.exceeded ? '⚠️ BUDGET EXCEEDED' : status.nearing ? '🔔 NEARING LIMIT' : '✅ ON TRACK'}
          </Text>
          <View style={styles.statusContent}>
            <View>
              <Text style={styles.statusAmount}>${budget.spent.toFixed(2)}</Text>
              <Text style={styles.statusSubtext}>Spent this week</Text>
            </View>
            <View style={styles.statusDivider} />
            <View>
              <Text style={styles.statusAmount}>${budget.remaining.toFixed(2)}</Text>
              <Text style={styles.statusSubtext}>Remaining</Text>
            </View>
          </View>
        </View>

        {/* Progress Circle */}
        <View style={styles.card}>
          <View style={styles.progressCircleContainer}>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercentage}>{Math.min(100, budget.percentage).toFixed(0)}%</Text>
              <Text style={styles.progressLabel}>spent</Text>
            </View>
            <View style={styles.progressDetails}>
              <View style={styles.progressDetailRow}>
                <View style={styles.progressBar1} />
                <Text style={styles.progressDetailText}>${budget.spent.toFixed(2)} of ${budget.budget?.weeklyLimit.toFixed(2)}</Text>
              </View>
              <Text style={styles.budgetWarning}>
                {status.exceeded
                  ? `Over budget by $${(budget.spent - (budget.budget?.weeklyLimit || 0)).toFixed(2)}`
                  : `${Math.max(0, 100 - budget.percentage).toFixed(0)}% remaining`}
              </Text>
            </View>
          </View>
        </View>

        {/* Budget History Chart */}
        {history.length > 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Budget History</Text>
            <BarChart
              data={chartData}
              width={width - 40}
              height={250}
              yAxisLabel="$"
              yAxisSuffix=""
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                barPercentage: 0.7,
              }}
              verticalLabelRotation={0}
            />
          </View>
        )}

        {/* Budget Actions */}
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="create" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Edit Weekly Budget</Text>
          </TouchableOpacity>
        </View>

        {/* Tips */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💡 Budget Tips</Text>
          <Text style={styles.tip}>• Set a realistic budget based on your income</Text>
          <Text style={styles.tip}>• Review your spending weekly</Text>
          <Text style={styles.tip}>• Categorize expenses to identify patterns</Text>
          <Text style={styles.tip}>• Adjust your budget as your income changes</Text>
        </View>
      </ScrollView>

      {/* Edit Budget Modal */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCloseButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Set Budget</Text>
              <TouchableOpacity onPress={handleSetBudget}>
                <Text style={styles.modalSaveButton}>Save</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Weekly Budget Limit</Text>
              <View style={styles.amountContainer}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="500"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                  value={budgetInput}
                  onChangeText={setBudgetInput}
                />
              </View>
              <Text style={styles.modalHint}>This is your target spending limit for the week</Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  statusCard: {
    backgroundColor: '#4CAF50',
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  statusCardWarning: {
    backgroundColor: '#FFA500',
  },
  statusCardExceeded: {
    backgroundColor: '#FF6B6B',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    letterSpacing: 1,
  },
  statusContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statusAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  statusDivider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  progressCircleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    borderWidth: 8,
    borderColor: '#007AFF',
  },
  progressPercentage: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  progressLabel: {
    fontSize: 12,
    color: '#666',
  },
  progressDetails: {
    flex: 1,
  },
  progressDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBar1: {
    width: '100%',
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressDetailText: {
    fontSize: 12,
    color: '#666',
  },
  budgetWarning: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  tip: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  modalCloseButton: {
    fontSize: 16,
    color: '#999',
  },
  modalSaveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomColor: '#007AFF',
    borderBottomWidth: 2,
    marginBottom: 12,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    paddingVertical: 12,
  },
  modalHint: {
    fontSize: 12,
    color: '#999',
  },
});

export default BudgetScreen;

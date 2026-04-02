import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@store/index';
import Ionicons from '@expo/vector-icons/Ionicons';
import { savingsService } from '@services/savingsService';
import { setGoals, addGoal } from '@store/slices/savingsSlice';
import { budgetService } from '@services/budgetService';

const SavingsScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [userId] = useState('default-user');
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [budget, setBudget] = useState<any>(null);

  const goals = useSelector((state: RootState) => state.savings.goals);
  const totalSavings = useSelector((state: RootState) => state.savings.totalSavings);

  // Form state
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [priority, setPriority] = useState<'short-term' | 'long-term'>('short-term');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadSavingsData();
  }, []);

  const loadSavingsData = async () => {
    try {
      const goals = await savingsService.getActiveGoals(userId);
      dispatch(setGoals(goals));

      const budgetStatus = await budgetService.getBudgetStatus(userId);
      setBudget(budgetStatus);
    } catch (error) {
      console.error('Error loading savings:', error);
      Alert.alert('Error', 'Failed to load savings');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSavingsData();
    setRefreshing(false);
  };

  const handleAddGoal = async () => {
    if (!title || !targetAmount || parseFloat(targetAmount) <= 0) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      const newGoal = await savingsService.createGoal(
        userId,
        title,
        parseFloat(targetAmount),
        priority,
        undefined,
        description
      );
      dispatch(addGoal(newGoal));

      // Reset form
      setTitle('');
      setTargetAmount('');
      setPriority('short-term');
      setDescription('');
      setModalVisible(false);

      Alert.alert('Success', 'Savings goal created');
    } catch (error) {
      console.error('Error adding goal:', error);
      Alert.alert('Error', 'Failed to create goal');
    }
  };

  const suggestedAmount = budget?.remaining ? Math.floor(budget.remaining / 2) : 0;

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {/* Total Savings */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Saved</Text>
          <Text style={styles.totalAmount}>${totalSavings.toFixed(2)}</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalGoals}>{goals.length} active goals</Text>
            <Text style={styles.totalPercentage}>
              {goals.length > 0
                ? (
                    (totalSavings /
                      goals.reduce((sum, g) => sum + g.targetAmount, 0)) *
                    100
                  ).toFixed(0)
                : 0}
              % completed
            </Text>
          </View>
        </View>

        {/* Suggested Savings */}
        {suggestedAmount > 0 && (
          <View style={styles.suggestionCard}>
            <View>
              <Text style={styles.suggestionLabel}>Suggested Savings</Text>
              <Text style={styles.suggestionAmount}>${suggestedAmount}</Text>
              <Text style={styles.suggestionText}>From this week's remaining budget</Text>
            </View>
            <TouchableOpacity style={styles.suggestionButton}>
              <Ionicons name="checkmark" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Goals */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Goals</Text>
          {goals.length === 0 ? (
            <Text style={styles.emptyText}>No savings goals yet. Create one!</Text>
          ) : (
            goals.map((goal) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              return (
                <View key={goal.id} style={styles.goalItem}>
                  <View style={styles.goalHeader}>
                    <View>
                      <Text style={styles.goalTitle}>{goal.title}</Text>
                      <Text style={styles.goalPriority}>
                        {goal.priority === 'short-term' ? '⏱️ Short-term' : '📅 Long-term'}
                      </Text>
                    </View>
                    <Text style={styles.goalPercentage}>{progress.toFixed(0)}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(progress, 100)}%`,
                          backgroundColor: goal.priority === 'short-term' ? '#FF9800' : '#2196F3',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.goalAmount}>
                    ${goal.currentAmount.toFixed(2)} / ${goal.targetAmount.toFixed(2)}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Savings Tips */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Savings Tips</Text>
          <Text style={styles.tip}>• Set clear, measurable savings goals</Text>
          <Text style={styles.tip}>• Prioritize short-term goals for quick wins</Text>
          <Text style={styles.tip}>• Automate your savings by setting reminders</Text>
          <Text style={styles.tip}>• Review progress weekly</Text>
          <Text style={styles.tip}>• Reduce unnecessary expenses to save more</Text>
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Goal Modal */}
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
              <Text style={styles.modalTitle}>New Goal</Text>
              <TouchableOpacity onPress={handleAddGoal}>
                <Text style={styles.modalSaveButton}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Title */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Goal Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Emergency Fund"
                  placeholderTextColor="#999"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              {/* Target Amount */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Target Amount</Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="1000"
                    placeholderTextColor="#999"
                    keyboardType="decimal-pad"
                    value={targetAmount}
                    onChangeText={setTargetAmount}
                  />
                </View>
              </View>

              {/* Priority */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Priority</Text>
                <View style={styles.priorityButtons}>
                  <TouchableOpacity
                    style={[
                      styles.priorityButton,
                      priority === 'short-term' && styles.priorityButtonActive,
                    ]}
                    onPress={() => setPriority('short-term')}
                  >
                    <Text
                      style={[
                        styles.priorityButtonText,
                        priority === 'short-term' && styles.priorityButtonTextActive,
                      ]}
                    >
                      Short-term (0-<1 year)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.priorityButton,
                      priority === 'long-term' && styles.priorityButtonActive,
                    ]}
                    onPress={() => setPriority('long-term')}
                  >
                    <Text
                      style={[
                        styles.priorityButtonText,
                        priority === 'long-term' && styles.priorityButtonTextActive,
                      ]}
                    >
                      Long-term (1+ years)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Description */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={styles.descriptionInput}
                  placeholder="Add details..."
                  placeholderTextColor="#999"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                />
              </View>
            </ScrollView>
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
  totalCard: {
    backgroundColor: '#667EEA',
    margin: 16,
    padding: 24,
    borderRadius: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  totalGoals: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  totalPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  suggestionCard: {
    backgroundColor: '#FFE5B4',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  suggestionLabel: {
    fontSize: 12,
    color: '#666',
  },
  suggestionAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
  },
  suggestionText: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  suggestionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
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
  goalItem: {
    paddingVertical: 12,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  goalPriority: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  goalPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667EEA',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  goalAmount: {
    fontSize: 12,
    color: '#666',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 24,
  },
  tip: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 50,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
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
    color: '#667EEA',
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomColor: '#667EEA',
    borderBottomWidth: 2,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667EEA',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    paddingVertical: 12,
  },
  priorityButtons: {
    gap: 10,
  },
  priorityButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  priorityButtonActive: {
    backgroundColor: '#667EEA',
    borderColor: '#667EEA',
  },
  priorityButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  priorityButtonTextActive: {
    color: '#fff',
  },
  descriptionInput: {
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000',
    height: 80,
    textAlignVertical: 'top',
  },
});

export default SavingsScreen;

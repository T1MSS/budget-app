import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, FlatList } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@store/index';
import Ionicons from '@expo/vector-icons/Ionicons';
import { billService } from '@services/billService';
import { setBills } from '@store/slices/billSlice';
import DateTimePicker from '@react-native-community/datetimepicker';

const BillsScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [userId] = useState('default-user');
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const bills = useSelector((state: RootState) => state.bills.upcomingBills);
  const unpaidTotal = useSelector((state: RootState) => state.bills.unpaidTotal);

  // Form state
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('utilities');
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    try {
      const upcomingBills = await billService.getUpcomingBills(userId, 30);
      dispatch(setBills(upcomingBills));
    } catch (error) {
      console.error('Error loading bills:', error);
      Alert.alert('Error', 'Failed to load bills');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBills();
    setRefreshing(false);
  };

  const handleAddBill = async () => {
    if (!name || !amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await billService.addBill(userId, name, parseFloat(amount), dueDate, category, 3, description);
      await loadBills();

      // Reset form
      setName('');
      setAmount('');
      setCategory('utilities');
      setDescription('');
      setDueDate(new Date());
      setModalVisible(false);

      Alert.alert('Success', 'Bill added successfully');
    } catch (error) {
      console.error('Error adding bill:', error);
      Alert.alert('Error', 'Failed to add bill');
    }
  };

  const handleMarkAsPaid = async (billId: string) => {
    try {
      await billService.markBillAsPaid(billId);
      await loadBills();
    } catch (error) {
      console.error('Error marking bill as paid:', error);
    }
  };

  const handleDateChange = (event: any, date?: Date) => {
    if (date) {
      setDueDate(date);
    }
    setShowDatePicker(false);
  };

  const categories = ['utilities', 'rent', 'insurance', 'subscription', 'loan', 'other'];

  const renderBillItem = ({ item }: { item: any }) => {
    const daysUntilDue = Math.ceil((new Date(item.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const isOverdue = daysUntilDue < 0;
    const isUrgent = daysUntilDue <= 3 && daysUntilDue >= 0;

    return (
      <View
        style={[
          styles.billItem,
          isOverdue && styles.billItemOverdue,
          isUrgent && styles.billItemUrgent,
        ]}
      >
        <View style={styles.billInfo}>
          <Text style={styles.billName}>{item.name}</Text>
          <Text style={styles.billDate}>
            {isOverdue
              ? '⚠️ Overdue'
              : isUrgent
              ? `⏰ Due in ${daysUntilDue} day(s)`
              : new Date(item.dueDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.billAmount}>
          <Text>${item.amount.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={styles.billCheckbox}
          onPress={() => handleMarkAsPaid(item.id)}
        >
          <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {/* Total Due */}
        <View style={styles.totalCard}>
          <View>
            <Text style={styles.totalLabel}>Total Due</Text>
            <Text style={styles.totalAmount}>${unpaidTotal.toFixed(2)}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{bills.length}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
          </View>
        </View>

        {/* Bills List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💳 Upcoming Bills</Text>
          {bills.length === 0 ? (
            <Text style={styles.emptyText}>No upcoming bills</Text>
          ) : (
            <FlatList
              data={bills}
              renderItem={renderBillItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Tips */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📝 Bill Management Tips</Text>
          <Text style={styles.tip}>• Set reminders for due dates</Text>
          <Text style={styles.tip}>• Consolidate bills on the same date if possible</Text>
          <Text style={styles.tip}>• Review bills monthly for unauthorized charges</Text>
          <Text style={styles.tip}>• Mark bills as paid after payment</Text>
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Bill Modal */}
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
              <Text style={styles.modalTitle}>Add Bill</Text>
              <TouchableOpacity onPress={handleAddBill}>
                <Text style={styles.modalSaveButton}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Bill Name */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Bill Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Electric Bill"
                  placeholderTextColor="#999"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              {/* Amount */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Amount *</Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="150.00"
                    placeholderTextColor="#999"
                    keyboardType="decimal-pad"
                    value={amount}
                    onChangeText={setAmount}
                  />
                </View>
              </View>

              {/* Due Date */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Due Date *</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons name="calendar" size={20} color="#FF6B6B" />
                  <Text style={styles.dateButtonText}>{dueDate.toLocaleDateString()}</Text>
                </TouchableOpacity>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={dueDate}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                />
              )}

              {/* Category */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Category</Text>
                <View style={styles.categoryButtons}>
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryButton,
                        category === cat && styles.categoryButtonActive,
                      ]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.categoryButtonText,
                          category === cat && styles.categoryButtonTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Description */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={styles.descriptionInput}
                  placeholder="Add notes..."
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
    backgroundColor: '#FF6B6B',
    margin: 16,
    padding: 24,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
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
  billItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  billItemOverdue: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderBottomWidth: 0,
  },
  billItemUrgent: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderBottomWidth: 0,
  },
  billInfo: {
    flex: 1,
  },
  billName: {
    fontSize: 14,
    fontWeight: 'bold',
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
    marginRight: 12,
  },
  billCheckbox: {
    padding: 4,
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
    backgroundColor: '#FF6B6B',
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
    color: '#FF6B6B',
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
    borderBottomColor: '#FF6B6B',
    borderBottomWidth: 2,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    paddingVertical: 12,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
  },
  dateButtonText: {
    fontSize: 14,
    color: '#000',
    marginLeft: 8,
    fontWeight: '500',
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  categoryButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  categoryButtonText: {
    fontSize: 12,
    color: '#666',
  },
  categoryButtonTextActive: {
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

export default BillsScreen;

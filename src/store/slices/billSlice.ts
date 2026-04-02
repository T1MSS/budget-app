import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Bill } from '@types/index';

interface BillState {
  bills: Bill[];
  upcomingBills: Bill[];
  unpaidTotal: number;
  loading: boolean;
  error: string | null;
}

const initialState: BillState = {
  bills: [],
  upcomingBills: [],
  unpaidTotal: 0,
  loading: false,
  error: null,
};

const billSlice = createSlice({
  name: 'bills',
  initialState,
  reducers: {
    setBills: (state, action: PayloadAction<Bill[]>) => {
      state.bills = action.payload;
      state.upcomingBills = action.payload.filter((b) => !b.isPaid);
      state.unpaidTotal = action.payload.filter((b) => !b.isPaid).reduce((sum, bill) => sum + bill.amount, 0);
      state.error = null;
    },
    addBill: (state, action: PayloadAction<Bill>) => {
      state.bills.push(action.payload);
      if (!action.payload.isPaid) {
        state.upcomingBills.push(action.payload);
        state.unpaidTotal += action.payload.amount;
      }
    },
    updateBill: (state, action: PayloadAction<Bill>) => {
      const index = state.bills.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        const oldBill = state.bills[index];
        state.bills[index] = action.payload;

        // Update totals
        if (!oldBill.isPaid && action.payload.isPaid) {
          state.unpaidTotal -= oldBill.amount;
          state.upcomingBills = state.upcomingBills.filter((b) => b.id !== action.payload.id);
        } else if (oldBill.isPaid && !action.payload.isPaid) {
          state.unpaidTotal += action.payload.amount;
          state.upcomingBills.push(action.payload);
        }
      }
    },
    removeBill: (state, action: PayloadAction<string>) => {
      const bill = state.bills.find((b) => b.id === action.payload);
      if (bill && !bill.isPaid) {
        state.unpaidTotal -= bill.amount;
      }
      state.bills = state.bills.filter((b) => b.id !== action.payload);
      state.upcomingBills = state.upcomingBills.filter((b) => b.id !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setBills, addBill, updateBill, removeBill, setLoading, setError } = billSlice.actions;
export default billSlice.reducer;

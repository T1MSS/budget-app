import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Budget } from '@types/index';

interface BudgetState {
  budget: Budget | null;
  spent: number;
  remaining: number;
  percentage: number;
  loading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  budget: null,
  spent: 0,
  remaining: 0,
  percentage: 0,
  loading: false,
  error: null,
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    setBudget: (
      state,
      action: PayloadAction<{ budget: Budget; spent: number; remaining: number; percentage: number }>
    ) => {
      state.budget = action.payload.budget;
      state.spent = action.payload.spent;
      state.remaining = action.payload.remaining;
      state.percentage = action.payload.percentage;
      state.error = null;
    },
    updateSpending: (state, action: PayloadAction<{ spent: number; remaining: number; percentage: number }>) => {
      state.spent = action.payload.spent;
      state.remaining = action.payload.remaining;
      state.percentage = action.payload.percentage;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setBudget, updateSpending, setLoading, setError } = budgetSlice.actions;
export default budgetSlice.reducer;

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Expense } from '@types/index';

interface ExpenseState {
  expenses: Expense[];
  weeklyTotal: number;
  loading: boolean;
  error: string | null;
}

const initialState: ExpenseState = {
  expenses: [],
  weeklyTotal: 0,
  loading: false,
  error: null,
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setExpenses: (state, action: PayloadAction<Expense[]>) => {
      state.expenses = action.payload;
      state.weeklyTotal = action.payload.reduce((sum, expense) => sum + expense.amount, 0);
      state.error = null;
    },
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
      state.weeklyTotal += action.payload.amount;
    },
    removeExpense: (state, action: PayloadAction<string>) => {
      const expense = state.expenses.find((e) => e.id === action.payload);
      if (expense) {
        state.weeklyTotal -= expense.amount;
        state.expenses = state.expenses.filter((e) => e.id !== action.payload);
      }
    },
    updateExpense: (state, action: PayloadAction<Expense>) => {
      const index = state.expenses.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) {
        const oldAmount = state.expenses[index].amount;
        state.expenses[index] = action.payload;
        state.weeklyTotal = state.weeklyTotal - oldAmount + action.payload.amount;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setExpenses, addExpense, removeExpense, updateExpense, setLoading, setError } = expenseSlice.actions;
export default expenseSlice.reducer;

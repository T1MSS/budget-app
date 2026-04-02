import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SavingsGoal } from '@types/index';

interface SavingsState {
  goals: SavingsGoal[];
  totalSavings: number;
  loading: boolean;
  error: string | null;
}

const initialState: SavingsState = {
  goals: [],
  totalSavings: 0,
  loading: false,
  error: null,
};

const savingsSlice = createSlice({
  name: 'savings',
  initialState,
  reducers: {
    setGoals: (state, action: PayloadAction<SavingsGoal[]>) => {
      state.goals = action.payload;
      state.totalSavings = action.payload.reduce((sum, goal) => sum + goal.currentAmount, 0);
      state.error = null;
    },
    addGoal: (state, action: PayloadAction<SavingsGoal>) => {
      state.goals.push(action.payload);
    },
    updateGoal: (state, action: PayloadAction<SavingsGoal>) => {
      const index = state.goals.findIndex((g) => g.id === action.payload.id);
      if (index !== -1) {
        const oldAmount = state.goals[index].currentAmount;
        state.goals[index] = action.payload;
        state.totalSavings = state.totalSavings - oldAmount + action.payload.currentAmount;
      }
    },
    removeGoal: (state, action: PayloadAction<string>) => {
      const goal = state.goals.find((g) => g.id === action.payload);
      if (goal) {
        state.totalSavings -= goal.currentAmount;
        state.goals = state.goals.filter((g) => g.id !== action.payload);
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

export const { setGoals, addGoal, updateGoal, removeGoal, setLoading, setError } = savingsSlice.actions;
export default savingsSlice.reducer;

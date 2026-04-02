import { configureStore } from '@reduxjs/toolkit';
import expenseReducer from './slices/expenseSlice';
import budgetReducer from './slices/budgetSlice';
import savingsReducer from './slices/savingsSlice';
import billReducer from './slices/billSlice';
import insightReducer from './slices/insightSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    expenses: expenseReducer,
    budget: budgetReducer,
    savings: savingsReducer,
    bills: billReducer,
    insights: insightReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['expenses/setExpenses', 'budget/setBudget'],
        ignoredPaths: ['expenses.expenses', 'budget.budget'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

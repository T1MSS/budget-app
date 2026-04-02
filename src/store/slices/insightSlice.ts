import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AIInsight, SpendingPattern } from '@types/index';

interface InsightState {
  insights: AIInsight[];
  patterns: SpendingPattern[];
  loading: boolean;
  error: string | null;
  lastGenerated: Date | null;
}

const initialState: InsightState = {
  insights: [],
  patterns: [],
  loading: false,
  error: null,
  lastGenerated: null,
};

const insightSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {
    setInsights: (state, action: PayloadAction<AIInsight[]>) => {
      state.insights = action.payload;
      state.lastGenerated = new Date();
      state.error = null;
    },
    setPatterns: (state, action: PayloadAction<SpendingPattern[]>) => {
      state.patterns = action.payload;
    },
    addInsight: (state, action: PayloadAction<AIInsight>) => {
      state.insights.unshift(action.payload);
    },
    clearInsights: (state) => {
      state.insights = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setInsights, setPatterns, addInsight, clearInsights, setLoading, setError } = insightSlice.actions;
export default insightSlice.reducer;

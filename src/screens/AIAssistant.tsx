import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@store/index';
import Ionicons from '@expo/vector-icons/Ionicons';
import { aiService } from '@services/aiService';
import { setInsights, setPatterns } from '@store/slices/insightSlice';

const AIAssistantScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [userId] = useState('default-user');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState('');

  const insights = useSelector((state: RootState) => state.insights.insights);
  const patterns = useSelector((state: RootState) => state.insights.patterns);

  useEffect(() => {
    loadAIData();
  }, []);

  const loadAIData = async () => {
    try {
      setLoading(true);
      const aiInsights = await aiService.generateInsights(userId);
      dispatch(setInsights(aiInsights));

      const spendingPatterns = await aiService.analyzeSpendingPatterns(userId);
      dispatch(setPatterns(spendingPatterns));

      const weeklySummary = await aiService.generateWeeklySummary(userId);
      setSummary(weeklySummary);
    } catch (error) {
      console.error('Error loading AI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAIData();
    setRefreshing(false);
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

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFB300" />
          <Text style={styles.loadingText}>Analyzing your finances...</Text>
        </View>
      ) : (
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
          {/* Welcome Card */}
          <View style={styles.welcomeCard}>
            <Ionicons name="sparkles" size={48} color="#FFB300" />
            <Text style={styles.welcomeTitle}>Financial Insights</Text>
            <Text style={styles.welcomeSubtitle}>Powered by AI Analysis</Text>
          </View>

          {/* Weekly Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📊 Weekly Summary</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>

          {/* AI Insights */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💡 AI Recommendations</Text>
            {insights.length === 0 ? (
              <Text style={styles.emptyText}>No insights available yet</Text>
            ) : (
              insights.map((insight) => (
                <View
                  key={insight.id}
                  style={[
                    styles.insightCard,
                    { borderLeftColor: getSeverityColor(insight.severity), borderLeftWidth: 4 },
                  ]}
                >
                  <View style={styles.insightHeader}>
                    <Text style={styles.insightTitle}>{insight.title}</Text>
                    <Text style={[styles.insightSeverity, { color: getSeverityColor(insight.severity) }]}>
                      {insight.severity}
                    </Text>
                  </View>
                  <Text style={styles.insightMessage}>{insight.message}</Text>
                  {insight.suggestedAction && (
                    <TouchableOpacity style={styles.actionButton}>
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                      <Text style={styles.actionButtonText}>{insight.suggestedAction}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>

          {/* Spending Patterns */}
          {patterns.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📈 Spending Patterns</Text>
              {patterns.map((pattern) => (
                <View key={pattern.category} style={styles.patternItem}>
                  <View style={styles.patternLeft}>
                    <Text style={styles.patternCategory}>{pattern.category}</Text>
                    <Text style={[styles.patternTrend, { color: pattern.trend === 'increasing' ? '#FF6B6B' : '#4CAF50' }]}>
                      {pattern.trend === 'increasing' ? '📈' : pattern.trend === 'decreasing' ? '📉' : '➡️'} {pattern.trend}
                    </Text>
                  </View>
                  <View style={styles.patternRight}>
                    <Text style={styles.patternAmount}>${pattern.totalSpent.toFixed(2)}</Text>
                    <Text style={styles.patternPercentage}>{pattern.percentage.toFixed(0)}% of total</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* AI Assistant Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🤖 About Your AI Assistant</Text>
            <Text style={styles.infoText}>
              Your AI assistant analyzes your spending habits, identifies patterns, and provides personalized recommendations to help you:
            </Text>
            <Text style={styles.bullet}>• Reduce unnecessary expenses</Text>
            <Text style={styles.bullet}>• Optimize your budget allocation</Text>
            <Text style={styles.bullet}>• Achieve your savings goals faster</Text>
            <Text style={styles.bullet}>• Avoid overspending patterns</Text>
            <Text style={styles.bullet}>• Get real-time financial alerts</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
  },
  welcomeCard: {
    backgroundColor: 'linear-gradient(135deg, #FFB300 0%, #FFA500 100%)',
    margin: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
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
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    fontFamily: 'monospace',
  },
  insightCard: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  insightSeverity: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  insightMessage: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFB300',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
    gap: 6,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  patternItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  patternLeft: {
    flex: 1,
  },
  patternCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    textTransform: 'capitalize',
  },
  patternTrend: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  patternRight: {
    alignItems: 'flex-end',
  },
  patternAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  patternPercentage: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  bullet: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 24,
  },
});

export default AIAssistantScreen;

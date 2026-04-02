import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

// Screens
import DashboardScreen from './Dashboard';
import ExpenseTrackerScreen from './ExpenseTracker';
import BudgetScreen from './Budget';
import SavingsScreen from './Savings';
import BillsScreen from './Bills';
import AIAssistantScreen from './AIAssistant';
import SettingsScreen from './Settings';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabScreenOptions = ({ route }: any) => ({
  tabBarIcon: ({ focused, color, size }: any) => {
    let iconName: any;

    if (route.name === 'Dashboard') {
      iconName = focused ? 'home' : 'home-outline';
    } else if (route.name === 'Expenses') {
      iconName = focused ? 'receipt' : 'receipt-outline';
    } else if (route.name === 'Budget') {
      iconName = focused ? 'wallet' : 'wallet-outline';
    } else if (route.name === 'Savings') {
      iconName = focused ? 'trending-up' : 'trending-up-outline';
    } else if (route.name === 'Bills') {
      iconName = focused ? 'calendar' : 'calendar-outline';
    } else if (route.name === 'AI') {
      iconName = focused ? 'sparkles' : 'sparkles-outline';
    }

    return <Ionicons name={iconName} size={size} color={color} />;
  },
  tabBarActiveTintColor: '#007AFF',
  tabBarInactiveTintColor: '#8E8E93',
  tabBarStyle: styles.tabBar,
  headerShown: true,
  headerStyle: styles.header,
  headerTintColor: '#fff',
  headerTitleStyle: styles.headerTitle,
});

function DashboardStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="DashboardMain" component={DashboardScreen} options={{ title: 'Dashboard', headerShown: false }} />
    </Stack.Navigator>
  );
}

function ExpenseStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ExpenseTracker" component={ExpenseTrackerScreen} options={{ title: 'Expenses' }} />
    </Stack.Navigator>
  );
}

function BudgetStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="BudgetMain" component={BudgetScreen} options={{ title: 'Budget' }} />
    </Stack.Navigator>
  );
}

function SavingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SavingsMain" component={SavingsScreen} options={{ title: 'Savings Goals' }} />
    </Stack.Navigator>
  );
}

function BillsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="BillsMain" component={BillsScreen} options={{ title: 'Bills & Reminders' }} />
    </Stack.Navigator>
  );
}

function AIStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AIMain" component={AIAssistantScreen} options={{ title: 'AI Assistant' }} />
    </Stack.Navigator>
  );
}

export default function Navigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={(props) => ({
          ...tabScreenOptions(props),
          lazy: false,
        })}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardStack}
          options={{ title: 'Dashboard', headerShown: false }}
        />
        <Tab.Screen
          name="Expenses"
          component={ExpenseStack}
          options={{ title: 'Expenses' }}
        />
        <Tab.Screen
          name="Budget"
          component={BudgetStack}
          options={{ title: 'Budget' }}
        />
        <Tab.Screen
          name="Savings"
          component={SavingsStack}
          options={{ title: 'Savings' }}
        />
        <Tab.Screen
          name="Bills"
          component={BillsStack}
          options={{ title: 'Bills' }}
        />
        <Tab.Screen
          name="AI"
          component={AIStack}
          options={{ title: 'AI' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopColor: '#E5E5EA',
    borderTopWidth: 1,
    paddingBottom: 5,
    paddingTop: 5,
  },
  header: {
    backgroundColor: '#007AFF',
    elevation: 4,
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
});

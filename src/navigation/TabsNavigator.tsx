import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AddExpenseScreen } from '../screens/AddExpenseScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { AIInsightsScreen } from '../screens/AIInsightsScreen';
import { ChatbotScreen } from '../screens/ChatbotScreen';
import { FuturePlannerScreen } from '../screens/FuturePlannerScreen';

export type AppTabParamList = {
  Dashboard: undefined;
  'Add Expense': undefined;
  Transactions: undefined;
  'AI Insights': undefined;
  Planner: undefined;
  Chatbot: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

const iconMap = {
  Dashboard: 'grid-outline',
  'Add Expense': 'add-circle-outline',
  Transactions: 'receipt-outline',
  'AI Insights': 'analytics-outline',
  Planner: 'telescope-outline',
  Chatbot: 'chatbubbles-outline',
} as const;

export function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        lazy: true,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          backgroundColor: 'transparent',
          position: 'absolute',
          borderTopWidth: 0,
          elevation: 0,
          height: 70,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarBackground: () => (
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={iconMap[route.name as keyof typeof iconMap]} size={size ?? 22} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Add Expense" component={AddExpenseScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="AI Insights" component={AIInsightsScreen} />
      <Tab.Screen name="Planner" component={FuturePlannerScreen} />
      <Tab.Screen name="Chatbot" component={ChatbotScreen} />
    </Tab.Navigator>
  );
}

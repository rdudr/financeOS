import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import Section from '../components/Section';
import { theme } from '../theme/theme';

export default function Dashboard() {
  return (
    <LinearGradient
      colors={['#0f172a', '#0a0a0c']}
      style={styles.gradientBase}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left']}>
        <View style={styles.container}>
          
          {/* Sidebar */}
          <Sidebar />

          {/* Main Content */}
          <View style={styles.main}>
            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <Header title="Dashboard" />
              <SearchBar />

              <Section
                title="Dashboard Types"
                items={[
                  "Overview",
                  "Executive Summary",
                  "Operations Dashboard",
                  "Financial Dashboard",
                ]}
              />

              <Section
                title="Report Summaries"
                items={[
                  "Weekly Reports",
                  "Monthly Insights",
                  "Quarterly Analysis",
                ]}
              />

              <Section
                title="Business Intelligence"
                items={[
                  "Performance Metrics",
                  "Predictive Analytics",
                ]}
              />
            </ScrollView>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBase: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  main: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl * 2,
  },
});

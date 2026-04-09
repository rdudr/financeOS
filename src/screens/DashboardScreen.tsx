import React, { useMemo, useCallback } from 'react';
import { ActivityIndicator, Dimensions, FlatList, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { theme } from '../constants/theme';
import { useTransactions } from '../context/TransactionsContext';
import { useInsights } from '../hooks/useInsights';
import { formatCurrency } from '../utils/format';

const chartWidth = Dimensions.get('window').width - 32;
const openingBalance = 7800;

export function DashboardScreen() {
  const { transactions, loading, error, reload, refreshing } = useTransactions();
  const { data: insightsData, loading: insightsLoading } = useInsights();

  const summary = useMemo(() => {
    const income = transactions.filter((item) => item.kind === 'income').reduce((sum, item) => sum + item.amount, 0);
    const expense = transactions.filter((item) => item.kind === 'expense').reduce((sum, item) => sum + item.amount, 0);
    const balance = openingBalance + income - expense;
    const recent = transactions.slice(0, 3);

    return { income, expense, balance, recent };
  }, [transactions]);

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.kind === 'expense').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4); // Top 4
  }, [transactions]);

  const chartData = useMemo(
    () => ({
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{ data: [120, 95, 160, 130, 175, 150, 220] }],
    }),
    [],
  );

  if (loading) {
    return (
      <ScreenShell>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={styles.loadingText}>Fetching live transactions...</Text>
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <SectionHeader title="Dashboard" subtitle="Your cash flow at a glance." action={<PrimaryButton title="Sync" onPress={reload} loading={refreshing} />} />

      {error ? (
        <View style={styles.errorBox}>
          <Ionicons name="warning" size={24} color={theme.colors.danger} />
          <Text style={styles.errorText}>{error.message}</Text>
        </View>
      ) : null}

      {insightsData?.dailyStatus ? (
        <GlassCard style={{ borderColor: insightsData.dailyStatus.status === 'exceeded' ? theme.colors.danger : theme.colors.accent, borderWidth: 1, backgroundColor: insightsData.dailyStatus.status === 'exceeded' ? 'rgba(255, 60, 60, 0.08)' : 'rgba(0, 240, 255, 0.05)' }}>
          <View style={styles.alertHeader}>
            <Ionicons name={insightsData.dailyStatus.status === 'exceeded' ? "warning" : "checkmark-circle"} size={20} color={insightsData.dailyStatus.status === 'exceeded' ? theme.colors.danger : theme.colors.accent} />
            <Text style={{ color: insightsData.dailyStatus.status === 'exceeded' ? theme.colors.danger : theme.colors.accent, fontWeight: '700', fontSize: 16 }}>
               Daily Actionable Target
            </Text>
          </View>
          <Text style={{ color: theme.colors.text, marginTop: 8, fontSize: 14 }}>
             {insightsData.dailyStatus.message}
          </Text>
          <Text style={{ color: theme.colors.muted, marginTop: 4, fontStyle: 'italic', fontSize: 13 }}>
            Safe Daily Limit: <Text style={{ color: theme.colors.accent }}>₹{insightsData.dailyStatus.safeDailyLimit.toFixed(2)}</Text>
          </Text>
        </GlassCard>
      ) : null}

      {insightsData?.alerts?.length > 0 ? (
        <GlassCard style={{ borderColor: theme.colors.danger, borderWidth: 1, backgroundColor: 'rgba(255, 60, 60, 0.08)' }}>
          <View style={styles.alertHeader}>
            <Ionicons name="warning" size={20} color={theme.colors.danger} />
            <Text style={{ color: theme.colors.danger, fontWeight: '700', fontSize: 16 }}>
               Risk Alerts
            </Text>
          </View>
          {insightsData.alerts.map((a: any, i: number) => (
            <Text key={i} style={{ color: theme.colors.text, marginTop: 8, fontSize: 14 }}>
               • {a.message}
            </Text>
          ))}
        </GlassCard>
      ) : null}

      <GlassCard>
        <View style={styles.balanceHeader}>
          <View>
            <Text style={styles.balanceLabel}>Current balance</Text>
            <Text style={styles.balanceValue}>{formatCurrency(summary.balance)}</Text>
          </View>
          <View style={styles.benchmark}>
            <Ionicons name="trending-up-outline" size={18} color={theme.colors.accent} />
            <Text style={styles.benchmarkText}>Healthy trend</Text>
          </View>
        </View>
      </GlassCard>

      <View style={styles.statsRow}>
        <StatCard label="Spent" value={formatCurrency(summary.expense)} detail="This month" />
        <StatCard label="Income" value={formatCurrency(summary.income)} detail="This month" />
      </View>

      <GlassCard>
        <SectionHeader title="Top Categories" subtitle="Where your money goes." />
        {categoryTotals.length > 0 ? (
          <View style={styles.categoryList}>
            {categoryTotals.map(c => (
              <View key={c.category} style={styles.categoryRow}>
                <Text style={styles.categoryName}>{c.category}</Text>
                <Text style={styles.categoryAmount}>{formatCurrency(c.amount)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.mutedText}>No expense categories recorded yet.</Text>
        )}
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Weekly trend" subtitle="A quick scan of spend momentum." />
        <LineChart
          data={chartData}
          width={chartWidth}
          height={220}
          withDots={false}
          withInnerLines={false}
          withOuterLines={false}
          withVerticalLines={false}
          yAxisLabel="$"
          yAxisSuffix=""
          chartConfig={{
            backgroundGradientFrom: 'transparent',
            backgroundGradientTo: 'transparent',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(0, 240, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(244, 247, 251, ${opacity})`,
            propsForBackgroundLines: {
              stroke: 'rgba(255,255,255,0.08)',
            },
          }}
          bezier
          style={styles.chart}
        />
      </GlassCard>

      <SectionHeader title="Recent activity" subtitle="Latest transactions from your ledger." />
      {summary.recent.length ? (
        <View style={styles.listContainer}>
          <FlatList
            data={summary.recent}
            keyExtractor={useCallback((item: any) => item.id, [])}
            renderItem={useCallback(({ item }: any) => <TransactionRow item={item} />, [])}
            scrollEnabled={false}
            ItemSeparatorComponent={useCallback(() => <View style={{ height: theme.spacing.sm }} />, [])}
            windowSize={5}
            maxToRenderPerBatch={10}
            removeClippedSubviews={true}
          />
        </View>
      ) : (
        <EmptyState title="No recent transactions" subtitle="Add an expense to populate the feed." />
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    minHeight: 200,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  loadingText: {
    color: theme.colors.muted,
    fontSize: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 125, 125, 0.1)',
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderColor: theme.colors.danger,
    borderWidth: 1,
    gap: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.danger,
    fontWeight: '600',
    flex: 1,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  balanceLabel: {
    color: theme.colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceValue: {
    color: theme.colors.text,
    fontSize: 34,
    fontWeight: '800',
    marginTop: 8,
  },
  benchmark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.cardGlow,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  benchmarkText: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  categoryList: {
    gap: theme.spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  categoryName: {
    color: theme.colors.muted,
    fontSize: 14,
  },
  categoryAmount: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  mutedText: {
    color: theme.colors.muted,
    fontSize: 14,
    fontStyle: 'italic',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 20,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  }
});

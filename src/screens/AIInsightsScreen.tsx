import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { theme } from '../constants/theme';
import { useInsights } from '../hooks/useInsights';

const chartWidth = Dimensions.get('window').width - 32;

export function AIInsightsScreen() {
  const { metrics, labels, values, loading } = useInsights();

  return (
    <ScreenShell>
      <SectionHeader title="AI Insights" subtitle="Model-driven guidance based on your spending patterns." />

      <View style={styles.row}>
        {metrics.map((metric) => (
          <StatCard key={metric.title} label={metric.title} value={metric.value} detail={metric.detail} />
        ))}
      </View>

      <GlassCard>
        <SectionHeader title="Spending forecast" subtitle={loading ? 'Analyzing...' : 'Projected spend trend for the current week.'} />
        <LineChart
          data={{ labels, datasets: [{ data: values }] }}
          width={chartWidth}
          height={240}
          bezier
          withDots={false}
          withInnerLines={false}
          withOuterLines={false}
          withVerticalLines={false}
          yAxisLabel="$"
          chartConfig={{
            backgroundGradientFrom: 'transparent',
            backgroundGradientTo: 'transparent',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(74, 214, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(244, 247, 251, ${opacity})`,
            propsForBackgroundLines: {
              stroke: 'rgba(255,255,255,0.08)',
            },
          }}
          style={styles.chart}
        />
        <Text style={styles.note}>
          FinanceOS flags recurring charges, category spikes, and outlier days so you can act before the month closes.
        </Text>
      </GlassCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chart: {
    marginTop: 8,
    borderRadius: 20,
  },
  note: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
});

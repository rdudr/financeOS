import React from 'react';
import { StyleSheet, Text, View, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { theme } from '../constants/theme';
import { useInsights } from '../hooks/useInsights';

export function AIInsightsScreen() {
  const { data, loading, refresh } = useInsights();

  if (loading || !data) {
    return (
      <ScreenShell>
        <SectionHeader title="AI Decision Engine" subtitle="Calculating limits natively..." />
      </ScreenShell>
    );
  }

  const { analysis, predictions, insights, alerts, recommendations } = data;

  return (
    <ScreenShell preset="fixed">
      <SectionHeader title="Decision Engine" subtitle="Actionable limits based on running behavior." />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={theme.colors.accent} />}
        contentContainerStyle={styles.scrollContent}
      >
        <SectionHeader title="Performance Overview" style={{ marginTop: 24 }} />
        <View style={styles.row}>
          <StatCard label="Total Spent" value={`$${analysis.totalMonthlySpent?.toFixed(2) ?? 0}`} detail={`${analysis.wowChangePercentage}% WoW var`} />
          <StatCard label="Proj. End Balance" value={`$${predictions.projectedRemainingBalance?.toFixed(2) ?? 0}`} detail={`Est. remaining`} />
        </View>

        <SectionHeader title="Dynamic Limits & Forecasts" style={{ marginTop: 24 }} />
        <GlassCard style={styles.cardHighlight}>
           <Text style={styles.cardHeader}>EOM Expected Draw</Text>
           <Text style={styles.cardBigNumber}>${predictions.projectedEOMSpending.toFixed(2)}</Text>
           <Text style={styles.cardSubText}>Your current pacing multiplied over this month's frame.</Text>
        </GlassCard>

        {alerts.length > 0 && (
          <>
            <SectionHeader title="Critical Interventions" style={{ marginTop: 24 }} />
            {alerts.map((a: any, idx: number) => (
               <GlassCard key={idx} style={[styles.alertCard, { borderColor: a.severity === 'high' ? theme.colors.danger : theme.colors.warning }]}>
                 <View style={styles.alertHeader}>
                   <Ionicons name="warning" size={20} color={a.severity === 'high' ? theme.colors.danger : theme.colors.warning} />
                   <Text style={{ color: a.severity === 'high' ? theme.colors.danger : theme.colors.warning, fontWeight: 'bold' }}>
                      {a.severity.toUpperCase()} RISK ALERT
                   </Text>
                 </View>
                 <Text style={styles.alertMessage}>{a.message}</Text>
               </GlassCard>
            ))}
          </>
        )}

        <SectionHeader title="Engine Recommendations" style={{ marginTop: 24 }} />
        {recommendations.length > 0 ? recommendations.map((r: any, idx: number) => (
           <GlassCard key={idx} style={styles.recCard}>
              <View style={styles.alertHeader}>
                 <Ionicons name="bulb-outline" size={20} color={theme.colors.accent} />
                 <Text style={styles.recTitle}>Strategy</Text>
              </View>
              <Text style={styles.recMessage}>{r.message}</Text>
           </GlassCard>
        )) : (
           <Text style={styles.muted}>Your current models map perfectly to boundaries.</Text>
        )}

        {insights.length > 0 && (
          <>
            <SectionHeader title="Pacing Insights" style={{ marginTop: 24 }} />
            {insights.map((i: any, idx: number) => (
               <GlassCard key={idx} style={styles.insightCard}>
                 <Text style={styles.insightMessage}>{i.message}</Text>
               </GlassCard>
            ))}
          </>
        )}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  cardHighlight: {
    backgroundColor: 'rgba(0, 240, 255, 0.05)',
  },
  cardHeader: {
    color: theme.colors.muted,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardBigNumber: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: '700',
  },
  cardSubText: {
    color: theme.colors.muted,
    marginTop: 4,
    fontSize: 13,
  },
  alertCard: {
    marginBottom: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 60, 60, 0.05)'
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  alertMessage: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  recCard: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
  },
  recTitle: {
    color: theme.colors.accent,
    fontWeight: 'bold',
  },
  recMessage: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  muted: {
    color: theme.colors.muted,
    fontStyle: 'italic',
  },
  insightCard: {
    marginBottom: 8,
  },
  insightMessage: {
    color: theme.colors.muted,
    fontSize: 14,
  }
});

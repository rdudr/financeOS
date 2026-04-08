import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../constants/theme';
import { GlassCard } from './GlassCard';

type StatCardProps = {
  label: string;
  value: string;
  detail?: string;
};

export const StatCard = React.memo(function StatCard({ label, value, detail }: StatCardProps) {
  return (
    <GlassCard style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </GlassCard>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '47%',
  },
  label: {
    color: theme.colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
  },
  detail: {
    color: theme.colors.accent,
    marginTop: 6,
    fontSize: 12,
  },
});

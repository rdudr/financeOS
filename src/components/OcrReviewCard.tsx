import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { PrimaryButton } from './PrimaryButton';
import { theme } from '../constants/theme';
import { formatCurrency, formatDate } from '../utils/format';
import { ParsedReceipt } from '../utils/ocr';

type OcrReviewCardProps = {
  data: ParsedReceipt;
  onUse: () => void;
  onClear: () => void;
};

export function OcrReviewCard({ data, onUse, onClear }: OcrReviewCardProps) {
  return (
    <GlassCard>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Detected data</Text>
          <Text style={styles.badge}>{Math.round(data.confidence * 100)}% match</Text>
        </View>
        <Text style={styles.subtitle}>Review the parsed receipt before saving it to the ledger.</Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.value}>{data.amount != null ? formatCurrency(data.amount) : 'Not found'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Merchant</Text>
          <Text style={styles.value}>{data.merchant}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{data.date ? formatDate(data.date) : 'Not found'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Category</Text>
          <Text style={styles.value}>{data.category}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Use detected data" onPress={onUse} />
        <Text style={styles.clear} onPress={onClear}>
          Clear detection
        </Text>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  badge: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: '800',
    backgroundColor: theme.colors.cardGlow,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  grid: {
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  label: {
    color: theme.colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  value: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    gap: theme.spacing.sm,
  },
  clear: {
    color: theme.colors.muted,
    textAlign: 'center',
    fontSize: 12,
  },
});

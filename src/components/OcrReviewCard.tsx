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
  const confidencePercent = Math.round(data.confidence * 100);
  const isHighConfidence = confidencePercent >= 80;
  const isLowConfidence = confidencePercent < 60;
  
  const badgeColor = isHighConfidence ? theme.colors.success : isLowConfidence ? theme.colors.warning : theme.colors.accent;
  
  return (
    <GlassCard>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Detected data</Text>
          <Text style={[styles.badge, { color: badgeColor, backgroundColor: badgeColor + '20' }]}>
            {confidencePercent}% match
          </Text>
        </View>
        <Text style={styles.subtitle}>Review the parsed receipt before saving it to the ledger.</Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <Text style={[styles.value, data.amount == null && styles.errorValue]}>
            {data.amount != null ? formatCurrency(data.amount) : 'Not found (Required)'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Merchant</Text>
          <Text style={[styles.value, !data.merchant && styles.errorValue]}>
            {data.merchant || 'Not found (Required)'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={[styles.value, !data.date && styles.warningValue]}>
            {data.date ? formatDate(data.date) : 'Not found'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Category</Text>
          <Text style={[styles.value, data.category === 'Other' && styles.warningValue]}>
            {data.category}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Confirm & Use Data" onPress={onUse} />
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
    fontSize: 12,
    fontWeight: '800',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  grid: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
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
  errorValue: {
    color: theme.colors.danger,
  },
  warningValue: {
    color: theme.colors.warning,
  },
  actions: {
    gap: theme.spacing.sm,
  },
  clear: {
    color: theme.colors.muted,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
    marginTop: theme.spacing.xs,
  },
});

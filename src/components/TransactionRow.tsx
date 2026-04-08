import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { theme } from '../constants/theme';
import { formatCurrency, formatDate } from '../utils/format';
import { Transaction } from '../types/finance';

type TransactionRowProps = {
  item: Transaction;
};

export const TransactionRow = React.memo(function TransactionRow({ item }: TransactionRowProps) {
  const isIncome = item.kind === 'income';

  return (
    <GlassCard style={styles.card}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.merchant}>{item.merchant}</Text>
          <Text style={styles.meta}>{item.category} • {formatDate(item.date)}</Text>
          {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, isIncome ? styles.income : styles.expense]}>
            {isIncome ? '+' : '-'}{formatCurrency(item.amount)}
          </Text>
          <Text style={styles.type}>{isIncome ? 'Income' : 'Expense'}</Text>
        </View>
      </View>
    </GlassCard>
  );
});

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  merchant: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: theme.colors.muted,
    fontSize: 12,
  },
  note: {
    color: theme.colors.text,
    fontSize: 13,
    opacity: 0.9,
  },
  amount: {
    fontSize: 17,
    fontWeight: '800',
  },
  income: {
    color: theme.colors.success,
  },
  expense: {
    color: theme.colors.warning,
  },
  type: {
    color: theme.colors.muted,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState } from '../components/EmptyState';
import { theme } from '../constants/theme';
import { useTransactions } from '../context/TransactionsContext';

export function TransactionsScreen() {
  const { transactions, reload, refreshing } = useTransactions();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return transactions;
    }

    return transactions.filter((item) => {
      return [item.merchant, item.category, item.note].some((field) => field.toLowerCase().includes(query));
    });
  }, [search, transactions]);

  return (
    <ScreenShell>
      <SectionHeader title="Transaction List" subtitle="Search, inspect, and refresh your ledger." />

      <GlassCard>
        <Text style={styles.label}>Search</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Merchant, category, note"
          placeholderTextColor="rgba(244, 247, 251, 0.45)"
          style={styles.search}
        />
      </GlassCard>

      <SectionHeader title={`${filtered.length} entries`} subtitle={refreshing ? 'Refreshing...' : 'Pull in the latest records.'} action={<Text style={styles.refresh} onPress={reload}>Refresh</Text>} />

      {filtered.length ? (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionRow item={item} />}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
        />
      ) : (
        <EmptyState title="No matches" subtitle="Try a different search or add a new expense." />
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  label: {
    color: theme.colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  search: {
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.md,
  },
  refresh: {
    color: theme.colors.accent,
    fontWeight: '700',
    marginTop: 2,
  },
});

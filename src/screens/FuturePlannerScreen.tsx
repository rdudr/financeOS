import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-scale-moderate';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { Header } from '../components/Header';
import { SectionHeader } from '../components/SectionHeader';
import { GlassCard } from '../components/GlassCard';
import { TextField } from '../components/TextField';
import { PrimaryButton } from '../components/PrimaryButton';
import { theme } from '../constants/theme';
import { financeApi } from '../services/api';

export const FuturePlannerScreen = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [lastEval, setLastEval] = useState<{ message: string; risky: boolean } | null>(null);

  const fetchItems = async () => {
    try {
      const data = await financeApi.getFutureExpenses();
      setItems(data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

  const handleAdd = async () => {
    if (!title || !amount || !category) return;
    setLoading(true);
    setLastEval(null);
    try {
      const payload = {
        title,
        amount: Number(amount),
        category,
        priority,
      };
      
      const response = await financeApi.addFutureExpense(payload);
      
      if (response.evaluation) {
         if (response.evaluation.affordability === 'safe') {
            setLastEval({ message: `You can afford in ${response.evaluation.monthsToAfford} months`, risky: false });
         } else {
            setLastEval({ message: "This will break your budget", risky: true });
         }
      }

      setTitle('');
      setAmount('');
      setCategory('');
      fetchItems();
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell preset="fixed">
      <Header title="Future Planner" rightIcon="calendar" onRightPress={() => {}} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.accent} />}
      >
        <SectionHeader title="Log Upcoming Purchase" />
        <GlassCard>
          <TextField
            placeholder="What do you want to buy? (e.g. MacBook Pro)"
            value={title}
            onChangeText={setTitle}
            icon="cart"
          />
          <TextField
            placeholder="Price Limit ($)"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            icon="cash"
          />
          <TextField
            placeholder="Category (e.g. Electronics)"
            value={category}
            onChangeText={setCategory}
            icon="pricetag"
          />
          <View style={styles.priorityRow}>
             <Text style={styles.priorityLabel}>Priority Focus</Text>
             <View style={styles.chipArray}>
                {['low', 'medium', 'high'].map(p => (
                   <Text 
                      key={p} 
                      onPress={() => setPriority(p)}
                      style={[styles.chip, priority === p && styles.chipActive]}
                   >
                     {p.toUpperCase()}
                   </Text>
                ))}
             </View>
          </View>
          {lastEval && (
             <View style={[styles.evalBox, { borderColor: lastEval.risky ? theme.colors.danger : theme.colors.accent }]}>
                <Ionicons name={lastEval.risky ? "warning" : "checkmark-circle"} size={16} color={lastEval.risky ? theme.colors.danger : theme.colors.accent} />
                <Text style={[styles.evalText, { color: lastEval.risky ? theme.colors.danger : theme.colors.accent }]}>{lastEval.message}</Text>
             </View>
          )}
          <PrimaryButton title="Evaluate Timeline" onPress={handleAdd} loading={loading} style={{ marginTop: 16 }} />
        </GlassCard>

        <SectionHeader title="Your Affordability Projections" style={{ marginTop: 24 }} />
        {items.length === 0 ? (
          <GlassCard style={styles.centerContainer}>
             <Ionicons name="telescope-outline" size={40} color={theme.colors.muted} />
             <Text style={styles.emptyText}>Nothing tracked. Frame out your goals!</Text>
          </GlassCard>
        ) : (
          items.map((item) => (
            <GlassCard key={item._id || item.id} style={styles.itemCard}>
              <View style={styles.rowBetween}>
                <View style={styles.colLeft}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemMeta}>Target: ${item.amount?.toFixed(2)} | {item.category}</Text>
                  <View style={[styles.priorityBadge, { backgroundColor: item.priority === 'high' ? 'rgba(255, 60, 60, 0.2)' : 'rgba(255,255,255,0.05)'}]}>
                      <Text style={[styles.priorityText, { color: item.priority === 'high' ? theme.colors.danger : theme.colors.text }]}>[{item.priority}]</Text>
                  </View>
                </View>
                {item.status === 'planned' && (
                  <View style={styles.statusBox}>
                    <Ionicons name="hourglass" size={20} color={theme.colors.accent} />
                    <Text style={styles.statusText}>PLANNED</Text>
                  </View>
                )}
              </View>
            </GlassCard>
          ))
        )}
      </ScrollView>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 100,
  },
  priorityRow: {
    marginTop: 12,
  },
  priorityLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipArray: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  chipActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    color: theme.colors.accent,
    borderColor: theme.colors.accent,
    borderWidth: 1,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyText: {
    color: theme.colors.muted,
    marginTop: 12,
    fontSize: 14,
  },
  itemCard: {
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colLeft: {
    flex: 1,
  },
  itemTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  itemMeta: {
    color: theme.colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  priorityBadge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 240, 255, 0.05)',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
  },
  statusText: {
    color: theme.colors.accent,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
  },
  evalBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.03)'
  },
  evalText: {
    fontSize: 13,
    fontWeight: 'bold',
  }
});

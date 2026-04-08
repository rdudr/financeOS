import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { initialTransactions } from '../constants/mockData';
import { financeApi } from '../services/api';
import { Transaction } from '../types/finance';

type TransactionsContextValue = {
  transactions: Transaction[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
};

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const data = await financeApi.getTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown network error');
      throw err;
    }
  };

  useEffect(() => {
    let mounted = true;
    load()
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const reload = async () => {
    setRefreshing(true);
    try {
      await load();
    } catch (err) {
      // Error is stored via load
    } finally {
      setRefreshing(false);
    }
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    const saved = await financeApi.createTransaction(transaction);
    setTransactions((current) => [saved, ...current]);
    // Auto refresh to sync completely with backend totals
    await reload();
  };

  const value = useMemo(
    () => ({ transactions, loading, refreshing, error, reload, addTransaction }),
    [loading, refreshing, error, transactions],
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions must be used inside TransactionsProvider');
  }

  return context;
}

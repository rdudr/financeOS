import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { initialTransactions } from '../constants/mockData';
import { financeApi } from '../services/api';
import { handleApiError, AppError } from '../utils/errorHandling';
import { Transaction, TransactionCategory } from '../types/finance';

type TransactionsContextValue = {
  transactions: Transaction[];
  loading: boolean;
  refreshing: boolean;
  error: AppError | null;
  merchantHistory: Record<string, TransactionCategory>;
  reload: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  clearError: () => void;
};

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorState, setErrorState] = useState<AppError | null>(null);

  const clearError = () => setErrorState(null);

  const load = async () => {
    setErrorState(null);
    try {
      const data = await financeApi.getTransactions();
      setTransactions(data);
    } catch (err) {
      const appErr = handleApiError(err, 'TransactionsContext.load');
      setErrorState(appErr);
      throw appErr;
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
    try {
      const saved = await financeApi.createTransaction(transaction);
      setTransactions((current) => [saved, ...current]);
      
      try {
        await reload();
      } catch (err) {
        // Rollback just the full refresh view or keep optimistic?
        // Kiro spec says: display error "Could not refresh dashboard. Your transaction was saved."
        setErrorState({
          code: 'REFRESH_FAILED',
          message: 'Could not refresh dashboard. Your transaction was saved.',
          statusCode: 0
        });
      }
    } catch (error) {
      const appErr = handleApiError(error, 'TransactionsContext.addTransaction');
      setErrorState(appErr);
      throw appErr;
    }
  };

  const merchantHistory = useMemo(() => {
    const history: Record<string, TransactionCategory> = {};
    const frequency: Record<string, Record<string, number>> = {};
    
    transactions.forEach(t => {
      if (t.kind === 'expense') {
        const merchant = t.merchant.trim().toLowerCase();
        if (!frequency[merchant]) frequency[merchant] = {};
        frequency[merchant][t.category] = (frequency[merchant][t.category] || 0) + 1;
      }
    });

    Object.keys(frequency).forEach(merchant => {
      let maxCat = '';
      let maxCount = 0;
      Object.entries(frequency[merchant]).forEach(([cat, count]) => {
        if (count > maxCount) {
          maxCount = count;
          maxCat = cat;
        }
      });
      history[merchant] = maxCat as TransactionCategory;
    });

    return history;
  }, [transactions]);

  const value = useMemo(
    () => ({ transactions, loading, refreshing, error: errorState, merchantHistory, reload, addTransaction, clearError }),
    [loading, refreshing, errorState, transactions, merchantHistory],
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

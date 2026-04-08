import { ChatMessage, InsightMetric, Transaction } from '../types/finance';

export const categories = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Travel', 'Other'] as const;

export const initialTransactions: Transaction[] = [
  {
    id: 'txn-1',
    amount: 42.5,
    category: 'Food',
    merchant: 'Luna Cafe',
    note: 'Team lunch',
    date: '2026-04-08T09:30:00.000Z',
    kind: 'expense',
  },
  {
    id: 'txn-2',
    amount: 1200,
    category: 'Income',
    merchant: 'FinanceOS',
    note: 'Monthly payroll',
    date: '2026-04-06T12:00:00.000Z',
    kind: 'income',
  },
  {
    id: 'txn-3',
    amount: 88.2,
    category: 'Transport',
    merchant: 'RideFlow',
    note: 'Client visit',
    date: '2026-04-05T14:10:00.000Z',
    kind: 'expense',
  },
  {
    id: 'txn-4',
    amount: 210.45,
    category: 'Bills',
    merchant: 'CloudStack',
    note: 'Subscription renewals',
    date: '2026-04-03T18:40:00.000Z',
    kind: 'expense',
  },
];

export const initialInsightMetrics: InsightMetric[] = [
  { title: 'Spend velocity', value: '14%', detail: 'Lower than last week' },
  { title: 'Top category', value: 'Food', detail: '31% of spend' },
  { title: 'Savings score', value: 'A-', detail: 'Healthy runway' },
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    text: 'I scanned your recent activity and found recurring spend in Food and Bills. Want a breakdown by category?',
    timestamp: '09:15',
  },
];

export const chartLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const chartValues = [120, 80, 140, 95, 170, 150, 210];

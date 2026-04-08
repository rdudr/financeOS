export type TransactionCategory =
  | 'Food'
  | 'Transport'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Travel'
  | 'Income'
  | 'Other';

export type TransactionKind = 'expense' | 'income';

export type Transaction = {
  id: string;
  amount: number;
  category: TransactionCategory;
  merchant: string;
  note: string;
  date: string;
  kind: TransactionKind;
  receiptUri?: string | null;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
};

export type InsightMetric = {
  title: string;
  value: string;
  detail: string;
};

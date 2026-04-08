import { TransactionCategory } from '../types/finance';

export type MerchantRule = {
  merchant: string;
  category: TransactionCategory;
};

export const merchantRules: MerchantRule[] = [
  { merchant: 'luna cafe', category: 'Food' },
  { merchant: 'starbucks', category: 'Food' },
  { merchant: 'ubereats', category: 'Food' },
  { merchant: 'rideflow', category: 'Transport' },
  { merchant: 'uber', category: 'Transport' },
  { merchant: 'lyft', category: 'Transport' },
  { merchant: 'cloudstack', category: 'Bills' },
  { merchant: 'netflix', category: 'Bills' },
  { merchant: 'spotify', category: 'Bills' },
  { merchant: 'apple', category: 'Shopping' },
  { merchant: 'amazon', category: 'Shopping' },
  { merchant: 'walgreens', category: 'Health' },
  { merchant: 'cvs', category: 'Health' },
  { merchant: 'delta', category: 'Travel' },
  { merchant: 'united', category: 'Travel' },
];

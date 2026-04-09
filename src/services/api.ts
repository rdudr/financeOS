import Constants from 'expo-constants';
import { initialInsightMetrics, initialTransactions, initialChatMessages } from '../constants/mockData';
import { ChatMessage, InsightMetric, Transaction } from '../types/finance';

const apiBaseUrl = Constants.expoConfig?.extra?.apiBaseUrl ?? '';
const hasBackend = apiBaseUrl && !apiBaseUrl.includes('example');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!hasBackend) {
    throw new Error('Backend not configured');
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export const financeApi = {
  async predictMerchantCategory(merchant: string) {
    if (hasBackend) {
      try {
        return await request<{ category: string; confidence: number }>('/merchants/predict', {
          method: 'POST',
          body: JSON.stringify({ merchant }),
        });
      } catch (err) {
        return { category: 'Other', confidence: 0 };
      }
    }
    return { category: 'Other', confidence: 0 };
  },

  async getDashboard() {
    try {
      if (hasBackend) {
        return await request<{ balance: number; spent: number; budget: number; transactions: Transaction[] }>('/dashboard');
      }
    } catch {
      // fall through to mock data
    }

    const spent = initialTransactions
      .filter((item) => item.kind === 'expense')
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      balance: 8420.45,
      spent,
      budget: 1200,
      transactions: initialTransactions,
    };
  },

  async getTransactions() {
    if (hasBackend) {
      return await request<Transaction[]>('/transactions');
    }
    return initialTransactions;
  },

  async createTransaction(payload: Omit<Transaction, 'id'>) {
    if (hasBackend) {
      return await request<Transaction>('/transactions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    return {
      ...payload,
      id: `txn-${Date.now()}`,
    };
  },

  async confirmReceipt(payload: { confirmationToken: string; confirmed: boolean; data?: any }) {
    if (hasBackend) {
      return await request<{ message: string; data: any; result: any }>('/ocr/confirm', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    return { message: 'Mock confirmed', data: payload.data, result: { deduped: false } };
  },

  async getInsights() {
    try {
      if (hasBackend) {
        return await request<any>('/insights');
      }
    } catch {
      // fall through
    }

    return {
      analysis: { totalMonthlySpent: 0, categoryBreakdown: [], wowChangePercentage: 0 },
      predictions: { projectedEOMSpending: 0, projectedRemainingBalance: 0 },
      insights: [{ type: "top_category", message: "You spent the most on Mock." }],
      alerts: [],
      recommendations: [{ type: "budget_pacing", message: "Connect to backend for deep pacing analytics." }]
    };
  },

  async sendMessage(message: string) {
    try {
      if (hasBackend) {
        return await request<{ reply: string; messages?: ChatMessage[] }>('/chat', {
          method: 'POST',
          body: JSON.stringify({ message }),
        });
      }
    } catch {
      // fall through
    }

    return {
      reply: `Based on your recent behavior, I would cap discretionary spend at 12% this week and move the rest into savings.`,
    };
  },

  async getMessages() {
    return initialChatMessages;
  },

  async addFutureExpense(payload: any) {
    if (hasBackend) {
      return await request<any>('/future/add', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return { futureExpense: { ...payload, id: 'mock', status: 'planned', createdAt: new Date().toISOString() }, evaluation: { monthsToAfford: 3, affordability: 'safe' } };
  },

  async getFutureExpenses() {
    if (hasBackend) {
      return await request<any[]>('/future');
    }
    return [];
  },

  async updateFutureExpense(id: string, payload: any) {
    if (hasBackend) {
      return await request<any>(`/future/update/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }
    return { ...payload, _id: id };
  },

  async deleteFutureExpense(id: string) {
    if (hasBackend) {
      return await request<any>(`/future/delete/${id}`, {
        method: 'DELETE',
      });
    }
    return { message: "Mock deleted" };
  },

  async savePushToken(payload: { token: string; deviceType: string }) {
    if (hasBackend) {
      return await request<{ message: string }>('/notifications/save-token', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return { message: 'Mock token saved' };
  },

  async uploadPdf(fileUri: string, passwords?: string) {
    if (hasBackend) {
      const formData = new FormData();
      formData.append('pdf', {
        uri: fileUri,
        type: 'application/pdf',
        name: 'statement.pdf'
      } as any);
      if (passwords) {
         formData.append('passwords', passwords);
      }

      const response = await fetch(`${apiBaseUrl}/pdf/upload`, {
        method: 'POST',
        headers: {
           // Let fetch set boundary for multipart/form-data naturally natively
        },
        body: formData,
      });
      if (!response.ok) {
         throw new Error('Failed to upload PDF');
      }
      return await response.json();
    }
    return { data: { merchant: 'Mock Bank PDF', amount: 450, date: new Date().toISOString(), currency: 'INR' }, confirmationToken: 'mock-pdf', isDuplicate: false };
  }
};

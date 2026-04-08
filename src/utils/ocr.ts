import { merchantRules } from '../constants/merchantMap';
import { TransactionCategory } from '../types/finance';

export type ParsedReceipt = {
  rawText: string;
  cleanedText: string;
  amount: number | null;
  merchant: string;
  date: string | null;
  category: TransactionCategory;
  confidence: number;
};

const amountPattern = /(?:total|amount|amt|due|balance|paid)?\s*\$?\s*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})|\d+(?:[.,]\d{2}))/i;
const datePatterns = [
  /\b(\d{4}-\d{2}-\d{2})\b/,
  /\b(\d{2}[/-]\d{2}[/-]\d{4})\b/,
  /\b(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})\b/,
  /\b([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/,
];

const merchantNoise = ['thank you', 'subtotal', 'total', 'balance', 'change', 'visa', 'mastercard', 'cash', 'receipt'];

export function normalizeOcrText(text: string) {
  return text
    .normalize('NFKC')
    .replace(/[|]+/g, 'I')
    .replace(/\s+/g, ' ')
    .replace(/[\u0000-\u001f]+/g, ' ')
    .trim();
}

export function normalizeMerchantName(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9&\s.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseAmount(text: string) {
  const match = text.match(amountPattern);
  if (!match) {
    return null;
  }

  const numeric = match[1].replace(/,/g, '');
  const parsed = Number(numeric);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseDate(text: string) {
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const parsed = new Date(match[1]);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString();
      }
    }
  }

  return null;
}

export function parseMerchant(text: string) {
  const lines = text
    .split(/\n|\r/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !merchantNoise.some((noise) => line.toLowerCase().includes(noise)))
    .filter((line) => !/^\$?\d/.test(line));

  const candidate = lines[0] ?? 'Unknown Merchant';
  return candidate.length > 40 ? candidate.slice(0, 40).trim() : candidate;
}

export function matchMerchantCategory(merchant: string): { merchant: string; category: TransactionCategory; confidence: number } {
  const normalizedMerchant = normalizeMerchantName(merchant);
  const exactMatch = merchantRules.find((rule) => normalizedMerchant.includes(rule.merchant));
  if (exactMatch) {
    return {
      merchant: exactMatch.merchant.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      category: exactMatch.category,
      confidence: 0.96,
    };
  }

  const fallbackRule = merchantRules.find((rule) => normalizedMerchant.includes(rule.merchant.split(' ')[0]));
  if (fallbackRule) {
    return {
      merchant: fallbackRule.merchant.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      category: fallbackRule.category,
      confidence: 0.78,
    };
  }

  return {
    merchant,
    category: 'Other',
    confidence: 0.42,
  };
}

export function parseReceiptText(rawText: string): ParsedReceipt {
  const cleanedText = normalizeOcrText(rawText);
  const amount = parseAmount(cleanedText);
  const merchant = parseMerchant(cleanedText);
  const date = parseDate(cleanedText);
  const matched = matchMerchantCategory(merchant);

  return {
    rawText,
    cleanedText,
    amount,
    merchant: matched.merchant,
    date,
    category: matched.category,
    confidence: matched.confidence,
  };
}

import Constants from 'expo-constants';
import { ocrExamples } from '../constants/ocrExamples';
import { ParsedReceipt, parseReceiptText } from '../utils/ocr';

const apiBaseUrl = Constants.expoConfig?.extra?.apiBaseUrl ?? '';
const hasBackend = apiBaseUrl && !apiBaseUrl.includes('example');

export type OcrParseResponse = {
  requiresConfirmation: boolean;
  ocrFailed: boolean;
  rawText: string;
  normalizedText: string;
  data: {
    merchant: string | null;
    amount: number | null;
    date: Date | string | null;
    currency: string;
  };
  confidence: number;
  confirmationToken: string;
};

export async function extractReceiptTransaction(imageUri: string): Promise<ParsedReceipt & { confirmationToken?: string; originalData?: any }> {
  if (!hasBackend) {
    const seededExample = ocrExamples[Math.floor(Math.random() * ocrExamples.length)];
    const fallbackParsed = parseReceiptText(seededExample.text);
    return { ...fallbackParsed, confirmationToken: `mock-token-${Date.now()}` };
  }

  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    name: 'receipt.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);

  const response = await fetch(`${apiBaseUrl}/ocr/parse`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`OCR parse failed: ${response.status}`);
  }

  const payload = (await response.json()) as OcrParseResponse;

  if (payload.ocrFailed) {
    throw new Error('FinanceOS could not confidently read the image text.');
  }

  // Convert string to Date instance if needed.
  let dateObj = payload.data.date;
  if (typeof dateObj === 'string') {
    dateObj = new Date(dateObj);
  }

  return {
    rawText: payload.rawText || '',
    cleanedText: payload.normalizedText || '',
    merchant: payload.data.merchant || '',
    amount: payload.data.amount || 0,
    date: dateObj ? (dateObj as Date).toISOString() : new Date().toISOString(),
    category: 'Other', // Model will guess this in AddExpenseScreen manually if needed
    confidence: payload.confidence || 0,
    confirmationToken: payload.confirmationToken,
    originalData: payload.data,
  };
}

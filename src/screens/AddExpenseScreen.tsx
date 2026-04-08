import React, { useMemo, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField } from '../components/TextField';
import { CategoryChip } from '../components/CategoryChip';
import { OcrReviewCard } from '../components/OcrReviewCard';
import { theme } from '../constants/theme';
import { categories } from '../constants/mockData';
import { useTransactions } from '../context/TransactionsContext';
import { TransactionCategory, TransactionKind } from '../types/finance';
import { extractReceiptTransaction } from '../services/ocr';
import { ParsedReceipt } from '../utils/ocr';

function toDateInputValue(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toIsoFromDateInput(value: string) {
  const normalized = value.trim();
  if (!normalized) {
    return new Date().toISOString();
  }

  const parsed = new Date(`${normalized}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

const defaultCategory = 'Food';

export function AddExpenseScreen() {
  const { addTransaction, reload } = useTransactions();
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [dateValue, setDateValue] = useState(toDateInputValue(new Date()));
  const [category, setCategory] = useState<TransactionCategory>(defaultCategory);
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<(ParsedReceipt & { confirmationToken?: string; originalData?: any }) | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsedAmount = useMemo(() => Number(amount), [amount]);
  const kind: TransactionKind = 'expense';

  const applyDetectedData = (result: ParsedReceipt) => {
    if (result.amount != null) {
      setAmount(result.amount.toFixed(2));
    }

    setMerchant(result.merchant);
    if (result.date) {
      setDateValue(result.date.slice(0, 10));
    }

    setCategory(result.category);
  };

  React.useEffect(() => {
    if (!merchant || merchant.length < 3) return;
    const timeoutId = setTimeout(async () => {
      try {
        const { financeApi } = require('../services/api');
        const pred = await financeApi.predictMerchantCategory(merchant);
        if (pred.confidence > 0.6 && categories.includes(pred.category as any)) {
          setCategory(pred.category as TransactionCategory);
        }
      } catch (err) {}
    }, 600);
    return () => clearTimeout(timeoutId);
  }, [merchant]);

  const scanReceipt = async (imageUri: string) => {
    setScanning(true);
    try {
      const result = await extractReceiptTransaction(imageUri);
      setOcrResult(result);
      applyDetectedData(result);
    } catch {
      Alert.alert('OCR failed', 'FinanceOS could not read the screenshot. You can still fill the fields manually.');
    } finally {
      setScanning(false);
    }
  };

  const pickReceipt = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow access to your photo library to upload a receipt screenshot.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.9,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;
      setReceiptUri(imageUri);
      setOcrResult(null);
      await scanReceipt(imageUri);
    }
  };

  const confirmDetectedData = () => {
    setOcrResult(null);
  };

  const clearDetectedData = () => {
    setOcrResult(null);
    setReceiptUri(null);
  };

  const submit = async () => {
    if (!parsedAmount || parsedAmount <= 0 || !merchant.trim()) {
      Alert.alert('Missing fields', 'Enter an amount and merchant name before saving.');
      return;
    }

    setSaving(true);
    try {
      const payloadDate = toIsoFromDateInput(dateValue);

      if (ocrResult?.confirmationToken) {
        // Intercept standard addTransaction and utilize safe backend confirmation deduping engine
        await import('../services/api').then(module => 
          module.financeApi.confirmReceipt({
            confirmationToken: ocrResult.confirmationToken as string,
            confirmed: true,
            data: {
              amount: parsedAmount,
              merchant: merchant.trim(),
              date: payloadDate,
              currency: 'INR',
              category,
            }
          })
        );
        await reload();
      } else {
        await addTransaction({
          amount: parsedAmount,
          merchant: merchant.trim(),
          note: note.trim(),
          category,
          date: payloadDate,
          kind,
          receiptUri,
        });
      }

      setAmount('');
      setMerchant('');
      setNote('');
      setDateValue(toDateInputValue(new Date()));
      setCategory(defaultCategory);
      setReceiptUri(null);
      setOcrResult(null);
      Alert.alert('Saved', 'Expense added to your ledger.');
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message || 'There was a network error saving the receipt.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenShell>
      <SectionHeader title="Add Expense" subtitle="Capture a manual entry or attach a receipt screenshot." />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <GlassCard>
          <TextField label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" />
          <View style={{ height: theme.spacing.md }} />
          <TextField label="Merchant" value={merchant} onChangeText={setMerchant} placeholder="Merchant or vendor" />
          <View style={{ height: theme.spacing.md }} />
          <TextField label="Date" value={dateValue} onChangeText={setDateValue} placeholder="YYYY-MM-DD" />
          <View style={{ height: theme.spacing.md }} />
          <TextField
            label="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Optional note"
            multiline
            numberOfLines={3}
            style={styles.multiline}
          />
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Category" subtitle="Choose the best fit for this spend." />
          <View style={styles.chips}>
            {categories.map((item) => (
              <CategoryChip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
            ))}
          </View>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Receipt screenshot" subtitle="Upload an image so the backend can extract details later." />
          <PrimaryButton title={receiptUri ? 'Replace screenshot' : 'Upload screenshot'} onPress={pickReceipt} loading={scanning} />
          {receiptUri ? <Image source={{ uri: receiptUri }} style={styles.preview} /> : null}
          {ocrResult ? <OcrReviewCard data={ocrResult} onUse={confirmDetectedData} onClear={clearDetectedData} /> : null}
        </GlassCard>

        <PrimaryButton title="Save Expense" onPress={submit} loading={saving} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: theme.spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    marginTop: theme.spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});

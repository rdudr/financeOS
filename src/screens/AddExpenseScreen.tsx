import React, { useMemo, useState, useRef } from 'react';
import { Alert, Image, ScrollView, StyleSheet, View, TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField } from '../components/TextField';
import { CategoryChip } from '../components/CategoryChip';
import { OcrReviewCard } from '../components/OcrReviewCard';
import { LoadingOverlay } from '../components/LoadingOverlay';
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
  const { addTransaction, merchantHistory, reload } = useTransactions();
  const amountRef = useRef<TextInput>(null);
  const merchantRef = useRef<TextInput>(null);
  const dateRef = useRef<TextInput>(null);
  const noteRef = useRef<TextInput>(null);
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [dateValue, setDateValue] = useState(toDateInputValue(new Date()));
  const [category, setCategory] = useState<TransactionCategory>(defaultCategory);
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<(ParsedReceipt & { confirmationToken?: string; originalData?: any }) | null>(null);
  const [scanning, setScanning] = useState(false);
  const [loadingState, setLoadingState] = useState({ visible: false, message: '', progress: 0 });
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
    const timer = setTimeout(() => {
      amountRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (!merchant || merchant.length < 3) return;
    const defaultCat = merchantHistory?.[merchant.trim().toLowerCase()];
    if (defaultCat) {
      setCategory(defaultCat);
    }
  }, [merchant, merchantHistory]);

  const scanReceipt = async (imageUri: string) => {
    setScanning(true);
    setLoadingState({ visible: true, message: 'Uploading image...', progress: 10 });
    
    try {
      const progressInterval = setInterval(() => {
        setLoadingState(prev => ({ ...prev, message: 'Processing receipt...', progress: Math.min(prev.progress + 25, 80) }));
      }, 600);

      const result = await extractReceiptTransaction(imageUri);
      
      clearInterval(progressInterval);
      setLoadingState({ visible: true, message: 'Validating data...', progress: 100 });
      
      setTimeout(() => {
        setLoadingState({ visible: false, message: '', progress: 0 });
        setOcrResult(result);
        applyDetectedData(result);
        setScanning(false);
      }, 500);
      
    } catch {
      setLoadingState({ visible: false, message: '', progress: 0 });
      setScanning(false);
      Alert.alert('OCR failed', 'FinanceOS could not read the screenshot. You can still fill the fields manually.');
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

  const pickPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
      });
      if (result.canceled) return;
      
      const fileUri = result.assets[0].uri;
      setScanning(true);
      setLoadingState({ visible: true, message: 'Parsing Bank PDF...', progress: 40 });
      
      const { financeApi } = require('../services/api');
      const response = await financeApi.uploadPdf(fileUri, "1234,password");
      
      setLoadingState({ visible: true, message: 'Validating data...', progress: 100 });
      
      setTimeout(() => {
        setLoadingState({ visible: false, message: '', progress: 0 });
        setOcrResult({ ...response.data, confirmationToken: response.confirmationToken });
        applyDetectedData(response.data);
        setScanning(false);
      }, 500);
      
    } catch (e: any) {
      setLoadingState({ visible: false, message: '', progress: 0 });
      setScanning(false);
      Alert.alert('PDF parser failed', e.message || 'Ensure the document is a valid bank statement PDF.');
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
          <TextField 
            ref={amountRef}
            label="Amount" 
            value={amount} 
            onChangeText={setAmount} 
            keyboardType="decimal-pad" 
            placeholder="0.00" 
            returnKeyType="next"
            onSubmitEditing={() => merchantRef.current?.focus()}
          />
          <View style={{ height: theme.spacing.md }} />
          <TextField 
            ref={merchantRef}
            label="Merchant" 
            value={merchant} 
            onChangeText={setMerchant} 
            placeholder="Merchant or vendor" 
            returnKeyType="next"
            onSubmitEditing={() => dateRef.current?.focus()}
          />
          <View style={{ height: theme.spacing.md }} />
          <TextField 
            ref={dateRef}
            label="Date" 
            value={dateValue} 
            onChangeText={setDateValue} 
            placeholder="YYYY-MM-DD" 
            returnKeyType="next"
            onSubmitEditing={() => noteRef.current?.focus()}
          />
          <View style={{ height: theme.spacing.md }} />
          <TextField
            ref={noteRef}
            label="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Optional note"
            multiline
            numberOfLines={3}
            style={styles.multiline}
            returnKeyType="done"
            onSubmitEditing={submit}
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
          <SectionHeader title="Receipt or Statement" subtitle="Upload an image or Bank PDF so the backend can extract details later." />
          <View style={styles.actionRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton title={receiptUri ? 'Replace screen' : 'Upload image'} onPress={pickReceipt} loading={scanning} />
            </View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Upload Bank PDF" onPress={pickPdf} loading={scanning} />
            </View>
          </View>
          {receiptUri ? <Image source={{ uri: receiptUri }} style={styles.preview} /> : null}
          {ocrResult ? <OcrReviewCard data={ocrResult} onUse={confirmDetectedData} onClear={clearDetectedData} /> : null}
        </GlassCard>

        <PrimaryButton title="Save Expense" onPress={submit} loading={saving} />
      </ScrollView>
      <LoadingOverlay visible={loadingState.visible} message={loadingState.message} progress={loadingState.progress} />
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    marginTop: theme.spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});

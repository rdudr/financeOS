import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { MessageBubble } from '../components/MessageBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyState } from '../components/EmptyState';
import { theme } from '../constants/theme';
import { useChatbot } from '../hooks/useChatbot';

export function ChatbotScreen() {
  const { messages, loading, sending, sendMessage } = useChatbot();
  const [draft, setDraft] = useState('');

  const handleSend = async () => {
    const text = draft;
    setDraft('');
    await sendMessage(text);
  };

  return (
    <ScreenShell scroll={false}>
      <SectionHeader title="Chatbot" subtitle="Ask for budgeting tips, anomaly detection, or category summaries." />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={20}>
        <GlassCard style={styles.chatCard}>
          {loading ? (
            <EmptyState title="Loading assistant" subtitle="Fetching your initial finance context..." />
          ) : (
            <FlatList
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <MessageBubble message={item} />}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          )}
        </GlassCard>

        <GlassCard style={styles.composer}>
          <Text style={styles.label}>Ask FinanceOS</Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="How much did I spend on food this week?"
            placeholderTextColor="rgba(244, 247, 251, 0.45)"
            style={styles.input}
            multiline
          />
          <PrimaryButton title="Send" onPress={handleSend} loading={sending} disabled={!draft.trim()} />
        </GlassCard>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    gap: theme.spacing.md,
  },
  chatCard: {
    flex: 1,
    minHeight: 320,
  },
  list: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  composer: {
    gap: theme.spacing.md,
  },
  label: {
    color: theme.colors.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    minHeight: 88,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    textAlignVertical: 'top',
  },
});

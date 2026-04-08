import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../constants/theme';
import { ChatMessage } from '../types/finance';

type MessageBubbleProps = {
  message: ChatMessage;
};

export const MessageBubble = React.memo(function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
      <Text style={styles.text}>{message.text}</Text>
      <Text style={styles.time}>{message.timestamp}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: 20,
    marginBottom: theme.spacing.sm,
    gap: 6,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: theme.colors.cardGlow,
    borderBottomRightRadius: 6,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surfaceStrong,
    borderBottomLeftRadius: 6,
  },
  text: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  time: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    textAlign: 'right',
  },
});

import { useEffect, useState } from 'react';
import { financeApi } from '../services/api';
import { ChatMessage } from '../types/finance';

const nowLabel = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

export function useChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let mounted = true;
    financeApi
      .getMessages()
      .then((items) => {
        if (mounted) {
          setMessages(items);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowLabel(),
    };

    setMessages((current) => [...current, userMessage]);
    setSending(true);

    try {
      const reply = await financeApi.sendMessage(trimmed);
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: reply.reply,
        timestamp: nowLabel(),
      };

      setMessages((current) => [...current, assistantMessage]);
    } finally {
      setSending(false);
    }
  };

  return { messages, loading, sending, sendMessage };
}

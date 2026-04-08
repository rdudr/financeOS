import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../constants/theme';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export function PrimaryButton({ title, onPress, loading = false, disabled = false, style }: PrimaryButtonProps) {
  const inactive = loading || disabled;

  return (
    <Pressable onPress={onPress} disabled={inactive} style={[styles.pressable, inactive && styles.disabled, style]}>
      <LinearGradient colors={[theme.colors.accent, theme.colors.accentStrong]} style={styles.gradient}>
        {loading ? <ActivityIndicator color="#041018" /> : <Text style={styles.text}>{title}</Text>}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  text: {
    color: '#041018',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },
  disabled: {
    opacity: 0.6,
  },
});

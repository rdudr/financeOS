import React from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '../constants/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  progress?: number; // 0-100
}

export function LoadingOverlay({ visible, message, progress }: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} accessible={true} accessibilityRole="progressbar">
      <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        {message && <Text style={styles.message}>{message}</Text>}
        {progress !== undefined && progress >= 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${Math.min(100, Math.max(0, progress))}%` }]} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  message: {
    ...theme.typography.h2,
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
    textAlign: 'center',
  },
  progressContainer: {
    width: '80%',
    height: 6,
    backgroundColor: theme.colors.surfaceStrong,
    borderRadius: theme.borderRadius.round,
    marginTop: theme.spacing.lg,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
});

import React, { useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { theme } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export function LockScreen() {
  const { unlock, biometricAvailable } = useAuth();
  const [loading, setLoading] = useState(false);
  const [shake] = useState(new Animated.Value(0));

  const handleUnlock = async () => {
    setLoading(true);
    const result = await unlock();
    setLoading(false);

    if (!result.success) {
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  const translateX = shake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-8, 0, 8],
  });

  return (
    <ScreenShell scroll={false}>
      <View style={styles.centered}>
        <Animated.View style={{ transform: [{ translateX }] }}>
          <GlassCard style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name="shield-checkmark-outline" size={38} color={theme.colors.accent} />
            </View>
            <Text style={styles.title}>FinanceOS</Text>
            <Text style={styles.subtitle}>
              Unlock with Face ID or Touch ID to protect your financial records.
            </Text>
            {!biometricAvailable ? (
              <Text style={styles.warning}>
                Biometrics are unavailable on this device. Device passcode fallback is enabled if supported.
              </Text>
            ) : null}
            <PrimaryButton title="Unlock App" onPress={handleUnlock} loading={loading} />
          </GlassCard>
        </Animated.View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  iconWrap: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.cardGlow,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.24)',
  },
  title: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  warning: {
    color: theme.colors.warning,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});

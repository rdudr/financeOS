import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

interface MenuItemProps {
  title: string;
  onPress?: () => void;
}

const MenuItem = React.memo(({ title, onPress }: MenuItemProps) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.container}>
      <BlurView intensity={20} tint="dark" style={styles.blurContainer}>
        <Text style={styles.title}>{title}</Text>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
      </BlurView>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  blurContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  title: {
    ...theme.typography.body,
  },
});

export default MenuItem;

import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../constants/theme';

type CategoryChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export const CategoryChip = React.memo(function CategoryChip({ label, selected = false, onPress }: CategoryChipProps) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.selected]}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  selected: {
    backgroundColor: theme.colors.cardGlow,
    borderColor: 'rgba(0, 240, 255, 0.38)',
  },
  label: {
    color: theme.colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  selectedLabel: {
    color: theme.colors.text,
  },
});

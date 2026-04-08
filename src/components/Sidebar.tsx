import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

const Sidebar = React.memo(() => {
  return (
    <BlurView intensity={40} tint="dark" style={styles.container}>
      <View style={styles.topSection}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="apps-outline" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="bar-chart-outline" size={24} color={theme.colors.icon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="wallet-outline" size={24} color={theme.colors.icon} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={24} color={theme.colors.icon} />
        </TouchableOpacity>
      </View>
    </BlurView>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 65,
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  topSection: {
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  bottomSection: {
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
  },
});

export default Sidebar;

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ClearanceStatus, DepthStatus } from '@/domain/types';

type BadgeVariant = 'ok' | 'caution' | 'danger' | 'unknown' | 'info' | 'lock' | 'bridge';

interface BadgeProps {
  label: string;
  variant: BadgeVariant;
  size?: 'sm' | 'md';
}

export function Badge({ label, variant, size = 'md' }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant], size === 'sm' && styles.sm]}>
      <Text style={[styles.text, styles[`text_${variant}`], size === 'sm' && styles.textSm]}>
        {label}
      </Text>
    </View>
  );
}

/** Převede ClearanceStatus na BadgeVariant */
export function clearanceVariant(status: ClearanceStatus): BadgeVariant {
  switch (status) {
    case 'ok': return 'ok';
    case 'caution': return 'caution';
    case 'blocked': return 'danger';
    case 'unknown': return 'unknown';
  }
}

/** Převede DepthStatus na BadgeVariant */
export function depthVariant(status: DepthStatus): BadgeVariant {
  switch (status) {
    case 'safe': return 'ok';
    case 'caution': return 'caution';
    case 'danger': return 'danger';
    case 'unknown': return 'unknown';
  }
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  textSm: {
    fontSize: 11,
  },

  // Variants
  ok: { backgroundColor: '#d1fae5' },
  caution: { backgroundColor: '#fef3c7' },
  danger: { backgroundColor: '#fee2e2' },
  unknown: { backgroundColor: '#f1f5f9' },
  info: { backgroundColor: '#dbeafe' },
  lock: { backgroundColor: '#f3e8ff' },
  bridge: { backgroundColor: '#ffedd5' },

  text_ok: { color: '#065f46' },
  text_caution: { color: '#92400e' },
  text_danger: { color: '#991b1b' },
  text_unknown: { color: '#475569' },
  text_info: { color: '#1e40af' },
  text_lock: { color: '#6b21a8' },
  text_bridge: { color: '#9a3412' },
});

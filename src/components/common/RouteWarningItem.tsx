import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteWarning, WarningSeverity } from '@/domain/types';
import { formatDistance } from '@/domain/utils';
import { useTranslation } from '@/i18n/useTranslation';

interface RouteWarningItemProps {
  warning: RouteWarning;
}

const SEVERITY_COLORS: Record<WarningSeverity, { bg: string; icon: string; text: string }> = {
  info: { bg: '#dbeafe', icon: '#1e40af', text: '#1e40af' },
  caution: { bg: '#fef3c7', icon: '#92400e', text: '#92400e' },
  danger: { bg: '#fee2e2', icon: '#991b1b', text: '#991b1b' },
};

const WARNING_ICONS: Record<RouteWarning['type'], keyof typeof Ionicons.glyphMap> = {
  low_bridge: 'git-branch-outline',
  shallow_water: 'water-outline',
  lock: 'lock-closed-outline',
  lock_closed: 'lock-closed',
  narrow_passage: 'resize-outline',
  speed_limit: 'speedometer-outline',
};

export function RouteWarningItem({ warning }: RouteWarningItemProps) {
  const { t } = useTranslation();
  const colors = SEVERITY_COLORS[warning.severity];
  const iconName = WARNING_ICONS[warning.type];

  const poiName =
    warning.bridge?.name ?? warning.lock?.name ?? null;

  return (
    <View style={[styles.row, { backgroundColor: colors.bg }]}>
      <Ionicons name={iconName} size={20} color={colors.icon} style={styles.icon} />
      <View style={styles.content}>
        <Text style={[styles.label, { color: colors.text }]}>
          {t(warning.messageKey)}
          {poiName ? ` – ${poiName}` : ''}
        </Text>
        <Text style={styles.distance}>
          {formatDistance(warning.distanceFromStartM)} od startu
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 6,
  },
  icon: {
    marginRight: 10,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  distance: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
});

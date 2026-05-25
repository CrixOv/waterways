import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlannedRoute } from '@/domain/types';
import { formatDistance, formatDuration } from '@/domain/utils';
import { useTranslation } from '@/i18n/useTranslation';

interface RouteSummaryCardProps {
  route: PlannedRoute;
  onStartNavigation: () => void;
  onClear: () => void;
}

export function RouteSummaryCard({
  route,
  onStartNavigation,
  onClear,
}: RouteSummaryCardProps) {
  const { t } = useTranslation();

  const dangerWarnings = route.warnings.filter((w) => w.severity === 'danger');
  const cautionWarnings = route.warnings.filter((w) => w.severity === 'caution');
  const hasDanger = dangerWarnings.length > 0;

  return (
    <View style={styles.card}>
      {/* Statistiky */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Ionicons name="map-outline" size={20} color="#0a7abf" />
          <Text style={styles.statValue}>
            {formatDistance(route.totalDistanceM)}
          </Text>
          <Text style={styles.statLabel}>{t('route_distance')}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.stat}>
          <Ionicons name="time-outline" size={20} color="#0a7abf" />
          <Text style={styles.statValue}>
            {formatDuration(route.estimatedDurationS)}
          </Text>
          <Text style={styles.statLabel}>{t('route_duration')}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.stat}>
          <Ionicons name="lock-closed-outline" size={20} color="#8e44ad" />
          <Text style={styles.statValue}>{route.locks.length}</Text>
          <Text style={styles.statLabel}>Komory</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.stat}>
          <Ionicons name="git-branch-outline" size={20} color="#e67e22" />
          <Text style={styles.statValue}>{route.bridges.length}</Text>
          <Text style={styles.statLabel}>Mosty</Text>
        </View>
      </View>

      {/* Varování */}
      {(dangerWarnings.length > 0 || cautionWarnings.length > 0) && (
        <View style={styles.warningsSummary}>
          {dangerWarnings.length > 0 && (
            <View style={styles.warningBadge}>
              <Ionicons name="warning" size={14} color="#991b1b" />
              <Text style={styles.warningDangerText}>
                {dangerWarnings.length} kritické varování
                {dangerWarnings.length > 1 ? 'í' : ''}
              </Text>
            </View>
          )}
          {cautionWarnings.length > 0 && (
            <View style={[styles.warningBadge, styles.cautionBadge]}>
              <Ionicons name="alert-circle" size={14} color="#92400e" />
              <Text style={styles.warningCautionText}>
                {cautionWarnings.length} upozornění
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Akce */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={onClear}
          accessibilityLabel={t('route_clear')}
          testID="route-clear-btn"
        >
          <Ionicons name="trash-outline" size={18} color="#64748b" />
          <Text style={styles.clearBtnText}>{t('route_clear')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.startBtn, hasDanger && styles.startBtnWarning]}
          onPress={onStartNavigation}
          accessibilityLabel={t('nav_start')}
          testID="route-start-nav-btn"
        >
          <Ionicons name="navigate" size={18} color="#ffffff" />
          <Text style={styles.startBtnText}>{t('nav_start')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0a3d62',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: '#e2e8f0',
  },
  warningsSummary: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  warningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#fee2e2',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  cautionBadge: {
    backgroundColor: '#fef3c7',
  },
  warningDangerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991b1b',
  },
  warningCautionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  clearBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  startBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#0a7abf',
  },
  startBtnWarning: {
    backgroundColor: '#d97706',
  },
  startBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});

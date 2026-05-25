import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationState } from '@/domain/types';
import { formatDistance, formatDuration, formatEta } from '@/domain/utils';
import { useTranslation } from '@/i18n/useTranslation';
import { useRouteStore, selectCurrentStep } from '@/store/route.store';

interface NavigationOverlayProps {
  navigation: NavigationState;
  onStop: () => void;
}

const MANEUVER_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  depart: 'navigate-outline',
  arrive: 'flag-outline',
  turn_left: 'arrow-back-outline',
  turn_right: 'arrow-forward-outline',
  straight: 'arrow-up-outline',
  slight_left: 'return-up-back-outline',
  slight_right: 'return-up-forward-outline',
  u_turn: 'sync-outline',
  enter_lock: 'lock-closed-outline',
  exit_lock: 'lock-open-outline',
  pass_bridge: 'git-branch-outline',
};

export function NavigationOverlay({ navigation, onStop }: NavigationOverlayProps) {
  const { t } = useTranslation();
  const currentStep = useRouteStore(selectCurrentStep);

  if (!navigation.isActive) return null;

  const maneuverIcon =
    currentStep ? (MANEUVER_ICONS[currentStep.maneuver] ?? 'navigate-outline') : 'navigate-outline';

  return (
    <View style={styles.container}>
      {/* Aktuální manévr – nahoře */}
      {currentStep && (
        <View style={styles.maneuverCard}>
          <View style={styles.maneuverIcon}>
            <Ionicons name={maneuverIcon} size={28} color="#ffffff" />
          </View>
          <View style={styles.maneuverText}>
            <Text style={styles.maneuverInstruction}>
              {t(currentStep.instructionKey)}
            </Text>
            {currentStep.waterwayName && (
              <Text style={styles.waterwayName} numberOfLines={1}>
                {currentStep.waterwayName}
              </Text>
            )}
          </View>
          <Text style={styles.stepDistance}>
            {formatDistance(currentStep.distanceM)}
          </Text>
        </View>
      )}

      {/* Varování – vybočení z trasy */}
      {navigation.isOffRoute && (
        <View style={styles.offRouteBanner}>
          <Ionicons name="warning-outline" size={16} color="#92400e" />
          <Text style={styles.offRouteText}>
            Vybočení z trasy – přepočítávám...
          </Text>
        </View>
      )}

      {/* Spodní lišta – ETA + zbývající čas/vzdálenost */}
      <View style={styles.bottomBar}>
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>{t('nav_time_remaining')}</Text>
          <Text style={styles.statValue}>
            {formatDuration(navigation.remainingDurationS)}
          </Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>{t('nav_distance_remaining')}</Text>
          <Text style={styles.statValue}>
            {formatDistance(navigation.remainingDistanceM)}
          </Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>{t('nav_eta')}</Text>
          <Text style={styles.statValue}>
            {navigation.estimatedArrivalAt
              ? formatEta(navigation.estimatedArrivalAt)
              : '--:--'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onStop}
          style={styles.stopBtn}
          accessibilityLabel={t('nav_stop')}
          testID="nav-stop-btn"
        >
          <Ionicons name="close" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: 0,
    pointerEvents: 'box-none',
  },

  // Aktuální manévr
  maneuverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a3d62',
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  maneuverIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0a7abf',
    alignItems: 'center',
    justifyContent: 'center',
  },
  maneuverText: {
    flex: 1,
  },
  maneuverInstruction: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  waterwayName: {
    fontSize: 13,
    color: '#90c9f1',
    marginTop: 2,
  },
  stepDistance: {
    fontSize: 15,
    fontWeight: '600',
    color: '#90c9f1',
  },

  // Off-route
  offRouteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef3c7',
    marginHorizontal: 12,
    marginBottom: 6,
    borderRadius: 10,
    padding: 10,
  },
  offRouteText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },

  // Spodní lišta
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a3d62',
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingBottom: 24, // safe area náhrada
    gap: 8,
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#90c9f1',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#0a7abf',
    opacity: 0.5,
  },
  stopBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e74c3c',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Bridge } from '@/domain/types';
import { useVesselStore } from '@/store/vessel.store';
import { checkBridgeClearance } from '@/domain/utils';
import { formatMeters } from '@/domain/utils';
import { useTranslation } from '@/i18n/useTranslation';
import { Badge, clearanceVariant } from '@/components/ui/Badge';
import { InfoRow } from '@/components/ui/InfoRow';

interface BridgeDetailCardProps {
  bridge: Bridge;
  onClose?: () => void;
}

export function BridgeDetailCard({ bridge, onClose }: BridgeDetailCardProps) {
  const { t } = useTranslation();
  const { vessel, isConfigured } = useVesselStore();
  const clearance = isConfigured ? checkBridgeClearance(vessel, bridge) : null;

  const clearanceLabel = () => {
    if (!clearance) return t('unknown');
    switch (clearance.overall) {
      case 'ok': return t('bridge_clearance_ok');
      case 'caution': return t('bridge_clearance_low');
      case 'blocked': return t('bridge_clearance_blocked');
      case 'unknown': return t('unknown');
    }
  };

  return (
    <View style={styles.card}>
      {/* Hlavička */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <Ionicons name="git-branch-outline" size={20} color="#e67e22" />
          </View>
          <View>
            <Text style={styles.title}>
              {bridge.name ?? t('bridge_title')}
            </Text>
            <Text style={styles.subtitle}>{t('bridge_title')}</Text>
          </View>
        </View>
        {onClose && (
          <TouchableOpacity
            onPress={onClose}
            accessibilityLabel={t('close')}
            testID="bridge-card-close"
          >
            <Ionicons name="close" size={22} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Stav průjezdu pro naši loď */}
      {isConfigured && clearance && (
        <View style={styles.clearanceRow}>
          <Badge
            label={clearanceLabel()}
            variant={clearanceVariant(clearance.overall)}
          />
          {clearance.height.marginM !== null && (
            <Text style={styles.marginText}>
              {clearance.height.marginM >= 0
                ? `+${clearance.height.marginM.toFixed(1)} m rezerva`
                : `${clearance.height.marginM.toFixed(1)} m chybí`}
            </Text>
          )}
        </View>
      )}

      {/* Detail */}
      <View style={styles.details}>
        <InfoRow
          label={t('bridge_height')}
          value={formatMeters(bridge.clearanceHeightM)}
          icon="arrow-up-outline"
          iconColor="#e67e22"
        />
        <InfoRow
          label={t('bridge_width')}
          value={formatMeters(bridge.clearanceWidthM)}
          icon="resize-outline"
          iconColor="#e67e22"
        />
        {bridge.type !== 'unknown' && (
          <InfoRow
            label="Typ mostu"
            value={bridge.type}
            icon="construct-outline"
          />
        )}
        {bridge.note && (
          <InfoRow
            label="Poznámka"
            value={bridge.note}
            icon="information-circle-outline"
          />
        )}
      </View>

      {bridge.closed && (
        <View style={styles.closedBanner}>
          <Ionicons name="warning" size={16} color="#991b1b" />
          <Text style={styles.closedText}>Most je dočasně uzavřen</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffedd5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  clearanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  marginText: {
    fontSize: 13,
    color: '#475569',
  },
  details: {
    gap: 2,
  },
  closedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    padding: 10,
  },
  closedText: {
    fontSize: 13,
    color: '#991b1b',
    fontWeight: '600',
  },
});

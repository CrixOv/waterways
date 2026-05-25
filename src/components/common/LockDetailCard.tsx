import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Lock } from '@/domain/types';
import { useVesselStore } from '@/store/vessel.store';
import { checkLockClearance, formatMeters } from '@/domain/utils';
import { useTranslation } from '@/i18n/useTranslation';
import { Badge, clearanceVariant } from '@/components/ui/Badge';
import { InfoRow } from '@/components/ui/InfoRow';

interface LockDetailCardProps {
  lock: Lock;
  onClose?: () => void;
}

export function LockDetailCard({ lock, onClose }: LockDetailCardProps) {
  const { t } = useTranslation();
  const { vessel, isConfigured } = useVesselStore();
  const clearance = isConfigured ? checkLockClearance(vessel, lock) : null;

  const handleCallPress = () => {
    if (!lock.phone) return;
    const url = `tel:${lock.phone.replace(/\s/g, '')}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Chyba', 'Nepodařilo se spustit volání'),
    );
  };

  const isOpenNow = lock.operatingHours?.isOpenNow;
  const statusLabel = lock.closed
    ? t('lock_closed')
    : isOpenNow === true
    ? t('lock_open')
    : isOpenNow === false
    ? t('lock_closed')
    : t('unknown');

  const statusVariant = lock.closed || isOpenNow === false ? 'danger' : isOpenNow === true ? 'ok' : 'unknown';

  return (
    <View style={styles.card}>
      {/* Hlavička */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed-outline" size={20} color="#8e44ad" />
          </View>
          <View>
            <Text style={styles.title}>
              {lock.name ?? t('lock_title')}
            </Text>
            <Text style={styles.subtitle}>{t('lock_title')}</Text>
          </View>
        </View>
        {onClose && (
          <TouchableOpacity
            onPress={onClose}
            accessibilityLabel={t('close')}
            testID="lock-card-close"
          >
            <Ionicons name="close" size={22} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Stav otevření + průjezd lodi */}
      <View style={styles.badgeRow}>
        <Badge label={statusLabel} variant={statusVariant} />
        {isConfigured && clearance && (
          <Badge
            label={
              clearance.overall === 'ok'
                ? t('lock_fits')
                : clearance.overall === 'blocked'
                ? clearance.width.status === 'blocked'
                  ? t('lock_too_wide')
                  : t('lock_too_tall')
                : t('unknown')
            }
            variant={clearanceVariant(clearance.overall)}
          />
        )}
      </View>

      {/* Rozměry komory */}
      <View style={styles.details}>
        <InfoRow
          label={t('lock_height')}
          value={formatMeters(lock.clearanceHeightM)}
          icon="arrow-up-outline"
          iconColor="#8e44ad"
        />
        <InfoRow
          label={t('lock_width')}
          value={formatMeters(lock.chamberWidthM)}
          icon="resize-outline"
          iconColor="#8e44ad"
        />
        <InfoRow
          label={t('lock_length')}
          value={formatMeters(lock.chamberLengthM)}
          icon="swap-horizontal-outline"
          iconColor="#8e44ad"
        />
        {lock.liftM !== null && (
          <InfoRow
            label="Převýšení"
            value={formatMeters(lock.liftM)}
            icon="trending-up-outline"
          />
        )}
      </View>

      {/* Provozní informace */}
      <View style={styles.details}>
        {lock.operatingHours?.raw && (
          <InfoRow
            label={t('lock_operating_hours')}
            value={lock.operatingHours.raw}
            icon="time-outline"
            iconColor="#0a7abf"
          />
        )}
        {lock.operator && (
          <InfoRow
            label="Provozovatel"
            value={lock.operator}
            icon="business-outline"
          />
        )}
        {lock.fee && (
          <InfoRow
            label={t('lock_fee')}
            value={lock.fee}
            icon="card-outline"
          />
        )}
        {lock.phone && (
          <InfoRow
            label={t('lock_phone')}
            value={lock.phone}
            icon="call-outline"
            iconColor="#27ae60"
            onPress={handleCallPress}
            testID="lock-call-btn"
          />
        )}
      </View>

      {lock.note && (
        <View style={styles.noteBanner}>
          <Ionicons name="information-circle-outline" size={16} color="#1e40af" />
          <Text style={styles.noteText}>{lock.note}</Text>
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
    backgroundColor: '#f3e8ff',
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
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  details: {
    gap: 2,
  },
  noteBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    padding: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 18,
  },
});

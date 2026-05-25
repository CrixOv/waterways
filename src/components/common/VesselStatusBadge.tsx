import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVesselStore } from '@/store/vessel.store';
import { useTranslation } from '@/i18n/useTranslation';
import { router } from 'expo-router';
import { TouchableOpacity } from 'react-native';

/**
 * Malý indikátor v rohu mapy – zobrazuje zda je loď nastavena.
 * Kliknutím přejde na Nastavení.
 */
export function VesselStatusBadge() {
  const { t } = useTranslation();
  const { vessel, isConfigured } = useVesselStore();

  if (!isConfigured) {
    return (
      <TouchableOpacity
        style={styles.notConfigured}
        onPress={() => router.push('/(tabs)/settings')}
        accessibilityLabel="Nastavit parametry lodi"
        testID="vessel-status-badge"
      >
        <Ionicons name="boat-outline" size={14} color="#92400e" />
        <Text style={styles.notConfiguredText}>Nastavte loď</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.configured}
      onPress={() => router.push('/(tabs)/settings')}
      accessibilityLabel={`Loď: ${vessel.name}`}
      testID="vessel-status-badge"
    >
      <Ionicons name="boat" size={14} color="#065f46" />
      <Text style={styles.configuredText} numberOfLines={1}>
        {vessel.name || 'Moje loď'}
      </Text>
      <Text style={styles.dimText}>
        {vessel.heightM}m · {vessel.draftM}m
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  notConfigured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#fef3c7',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#fbbf24',
  },
  notConfiguredText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  configured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#d1fae5',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#6ee7b7',
  },
  configuredText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065f46',
    maxWidth: 80,
  },
  dimText: {
    fontSize: 11,
    color: '#047857',
  },
});

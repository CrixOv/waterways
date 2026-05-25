import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Coordinate } from '@/domain/types';
import { useTranslation } from '@/i18n/useTranslation';

interface CoordinateInputProps {
  label: string;
  placeholder: string;
  value: Coordinate | null;
  iconName: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  onClear: () => void;
  onUseMyLocation?: () => void;
  testID?: string;
}

/**
 * Vstupní pole pro bod trasy.
 * Zobrazuje souřadnice pokud jsou zadány, jinak placeholder.
 * Tlačítko pro vymazání a volitelně "Použít moji polohu".
 */
export function CoordinateInput({
  label,
  placeholder,
  value,
  iconName,
  iconColor,
  onClear,
  onUseMyLocation,
  testID,
}: CoordinateInputProps) {
  const { t } = useTranslation();

  const displayValue = value
    ? `${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)}`
    : null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.row, !value && styles.rowEmpty]}>
        <View style={[styles.dot, { backgroundColor: iconColor }]}>
          <Ionicons name={iconName} size={14} color="#ffffff" />
        </View>

        <Text
          style={[styles.valueText, !value && styles.placeholderText]}
          numberOfLines={1}
          testID={testID}
        >
          {displayValue ?? placeholder}
        </Text>

        <View style={styles.actions}>
          {onUseMyLocation && !value && (
            <TouchableOpacity
              onPress={onUseMyLocation}
              style={styles.actionBtn}
              accessibilityLabel="Použít moji polohu"
              testID={testID ? `${testID}-locate` : undefined}
            >
              <Ionicons name="locate" size={18} color="#0a7abf" />
            </TouchableOpacity>
          )}
          {value && (
            <TouchableOpacity
              onPress={onClear}
              style={styles.actionBtn}
              accessibilityLabel="Vymazat bod"
              testID={testID ? `${testID}-clear` : undefined}
            >
              <Ionicons name="close-circle" size={20} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginLeft: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 48,
  },
  rowEmpty: {
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    flex: 1,
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  placeholderText: {
    color: '#94a3b8',
    fontWeight: '400',
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 4,
  },
});

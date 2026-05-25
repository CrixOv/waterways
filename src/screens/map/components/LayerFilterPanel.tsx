import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LayerVisibility } from '@/domain/types';
import { useTranslation } from '@/i18n/useTranslation';

interface LayerFilterPanelProps {
  visibility: LayerVisibility;
  onToggle: (layer: keyof LayerVisibility) => void;
  onClose: () => void;
}

interface LayerRowDef {
  key: keyof LayerVisibility;
  labelKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const LAYER_ROWS: LayerRowDef[] = [
  { key: 'waterways', labelKey: 'map_layer_waterways', icon: 'water-outline', color: '#0a7abf' },
  { key: 'depths', labelKey: 'map_layer_depth', icon: 'analytics-outline', color: '#27ae60' },
  { key: 'bridges', labelKey: 'map_layer_bridges', icon: 'git-branch-outline', color: '#e67e22' },
  { key: 'locks', labelKey: 'map_layer_locks', icon: 'lock-closed-outline', color: '#8e44ad' },
];

export function LayerFilterPanel({
  visibility,
  onToggle,
  onClose,
}: LayerFilterPanelProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('map_filters')}</Text>
        <TouchableOpacity
          onPress={onClose}
          accessibilityLabel={t('close')}
          testID="layer-filter-close"
        >
          <Ionicons name="close" size={22} color="#64748b" />
        </TouchableOpacity>
      </View>

      {LAYER_ROWS.map(({ key, labelKey, icon, color }) => (
        <View key={key} style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconDot, { backgroundColor: color + '22' }]}>
              <Ionicons name={icon} size={18} color={color} />
            </View>
            <Text style={styles.rowLabel}>{t(labelKey)}</Text>
          </View>
          <Switch
            value={visibility[key]}
            onValueChange={() => onToggle(key)}
            trackColor={{ false: '#e2e8f0', true: color + '88' }}
            thumbColor={visibility[key] ? color : '#94a3b8'}
            testID={`layer-toggle-${key}`}
            accessibilityLabel={t(labelKey)}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0a3d62',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f1f5f9',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 15,
    color: '#1e293b',
    fontWeight: '500',
  },
});

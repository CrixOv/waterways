import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InfoRowProps {
  label: string;
  value: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  onPress?: () => void;
  testID?: string;
}

export function InfoRow({ label, value, icon, iconColor = '#0a7abf', onPress, testID }: InfoRowProps) {
  const content = (
    <View style={styles.row}>
      {icon && (
        <Ionicons name={icon} size={18} color={iconColor} style={styles.icon} />
      )}
      <View style={styles.textWrap}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {onPress && (
        <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        testID={testID}
        accessibilityRole="button"
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View testID={testID}>{content}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  icon: {
    marginRight: 10,
    width: 22,
    textAlign: 'center',
  },
  textWrap: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 1,
  },
  value: {
    fontSize: 15,
    color: '#1e293b',
    fontWeight: '500',
  },
});

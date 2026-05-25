import React from 'react';
import { View, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/i18n/useTranslation';

interface MapControlsProps {
  isFollowingUser: boolean;
  isLocating: boolean;
  onLocatePress: () => void;
  onFiltersPress: () => void;
  onRoutePress: () => void;
  isNavigating: boolean;
}

export function MapControls({
  isFollowingUser,
  isLocating,
  onLocatePress,
  onFiltersPress,
  onRoutePress,
  isNavigating,
}: MapControlsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Pravý sloupec – vertikální tlačítka */}
      <View style={styles.column}>
        {/* Navigace na moji polohu */}
        <TouchableOpacity
          style={[styles.btn, isFollowingUser && styles.btnActive]}
          onPress={onLocatePress}
          accessibilityLabel={t('map_locate_me')}
          testID="map-locate-btn"
        >
          {isLocating ? (
            <ActivityIndicator size="small" color="#0a7abf" />
          ) : (
            <Ionicons
              name={isFollowingUser ? 'locate' : 'locate-outline'}
              size={22}
              color={isFollowingUser ? '#0a7abf' : '#475569'}
            />
          )}
        </TouchableOpacity>

        {/* Filtry vrstev */}
        <TouchableOpacity
          style={styles.btn}
          onPress={onFiltersPress}
          accessibilityLabel={t('map_filters')}
          testID="map-filters-btn"
        >
          <Ionicons name="layers-outline" size={22} color="#475569" />
        </TouchableOpacity>

        {/* Přejít na plánování trasy */}
        {!isNavigating && (
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary]}
            onPress={onRoutePress}
            accessibilityLabel={t('route_title')}
            testID="map-route-btn"
          >
            <Ionicons name="navigate" size={22} color="#ffffff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 12,
    bottom: 100,
    alignItems: 'flex-end',
    pointerEvents: 'box-none',
  },
  column: {
    gap: 8,
  },
  btn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  btnActive: {
    backgroundColor: '#e8f4fd',
    borderWidth: 1.5,
    borderColor: '#0a7abf',
  },
  btnPrimary: {
    backgroundColor: '#0a7abf',
  },
});

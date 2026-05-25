import React, { useRef, useCallback, useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { VesselStatusBadge } from '@/components/common/VesselStatusBadge';
import { LoadingOverlay, ErrorView } from '@/components/ui/Feedback';
import { WaterwayLayers } from './components/WaterwayLayers';
import { BridgeMarkers, LockMarkers } from './components/PoiMarkers';
import { RouteLayer, RouteEndpoints } from './components/RouteLayer';
import { NavigationOverlay } from './components/NavigationOverlay';
import { LayerFilterPanel } from './components/LayerFilterPanel';
import { MapControls } from './components/MapControls';
import { useMapStore } from '@/store/map.store';
import { useMapStyle } from '@/hooks/useMapStyle';
import { useRouteStore, selectIsNavigating } from '@/store/route.store';
import { useVesselStore } from '@/store/vessel.store';
import { useMapData } from '@/api/hooks/useWaterwayData';
import { useLocation } from '@/hooks/useLocation';
import { useMapBbox } from '@/hooks/useMapBbox';
import { useTranslation } from '@/i18n/useTranslation';
import { DEFAULT_MAP_CENTER } from '@/constants';
import type { Coordinate } from '@/domain/types';

export function MapScreen() {
  const { t } = useTranslation();
  const cameraRef = useRef<typeof MapLibreGL.Camera>(null);
  const [showFilters, setShowFilters] = useState(false);

  const {
    mapStyle: mapStyleKey,
    layerVisibility,
    selectedPoi,
    isFollowingUser,
    setSelectedPoi,
    clearSelectedPoi,
    toggleLayer,
    setFollowingUser,
    setViewport,
  } = useMapStore();

  const { plannedRoute, navigation, stopNavigation } = useRouteStore();
  const isNavigating = useRouteStore(selectIsNavigating);
  const { vessel, isConfigured } = useVesselStore();

  const resolvedMapStyle = useMapStyle(mapStyleKey);

  const { coordinate, isLoading: isLocating, error: locationError } = useLocation();
  const { dataBbox, updateBboxFromCenter } = useMapBbox();

  // Seed bbox immediately so data loads on startup without waiting for a map move.
  useEffect(() => {
    updateBboxFromCenter(
      { latitude: DEFAULT_MAP_CENTER.latitude, longitude: DEFAULT_MAP_CENTER.longitude },
      DEFAULT_MAP_CENTER.zoomLevel,
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {
    waterways, bridges, locks, depths,
    isLoading: isDataLoading,
    isError,
    error,
    refetch,
  } = useMapData(dataBbox);

  const selectedBridge = selectedPoi?.type === 'bridge'
    ? bridges.find((b) => b.id === selectedPoi.id) ?? null
    : null;
  const selectedLock = selectedPoi?.type === 'lock'
    ? locks.find((l) => l.id === selectedPoi.id) ?? null
    : null;

  const handleRegionChange = useCallback(
    (feature: GeoJSON.Feature<GeoJSON.Point>) => {
      const [lon, lat] = feature.geometry.coordinates;
      const zoomLevel = (feature.properties?.zoomLevel as number) ?? 10;
      const center: Coordinate = { latitude: lat, longitude: lon };
      setViewport({ center, zoomLevel });
      updateBboxFromCenter(center, zoomLevel);
    },
    [setViewport, updateBboxFromCenter],
  );

  const handleLocatePress = useCallback(() => {
    if (!coordinate) return;
    cameraRef.current?.flyTo(
      [coordinate.longitude, coordinate.latitude],
      800,
    );
    setFollowingUser(!isFollowingUser);
  }, [coordinate, isFollowingUser, setFollowingUser]);

  const handleBridgePress = useCallback(
    (bridgeId: string) => {
      setSelectedPoi({ type: 'bridge', id: bridgeId });
      router.push({ pathname: '/modals/bridge-detail', params: { bridgeId } });
    },
    [setSelectedPoi],
  );

  const handleLockPress = useCallback(
    (lockId: string) => {
      setSelectedPoi({ type: 'lock', id: lockId });
      router.push({ pathname: '/modals/lock-detail', params: { lockId } });
    },
    [setSelectedPoi],
  );

  return (
    <ScreenContainer noSafeArea transparent testID="map-screen">
      <MapLibreGL.MapView
        style={styles.map}
        mapStyle={resolvedMapStyle}
        onRegionDidChange={handleRegionChange}
        compassEnabled
        attributionPosition={{ bottom: 8, right: 8 }}
        logoPosition={{ bottom: 8, left: 8 }}
      >
        <MapLibreGL.Camera
          ref={cameraRef}
          zoomLevel={13}
          centerCoordinate={[14.4378, 50.0755]}
          animationMode="flyTo"
          animationDuration={1200}
          followUserLocation={isFollowingUser && !!coordinate}
          followUserMode="normal"
        />

        {coordinate && (
          <MapLibreGL.UserLocation
            visible
            showsUserHeadingIndicator
            androidRenderMode="compass"
          />
        )}

        <WaterwayLayers
          waterways={waterways}
          depths={depths}
          showWaterways={layerVisibility.waterways}
          showDepths={layerVisibility.depths}
          vesselDraftM={vessel.draftM}
        />

        <BridgeMarkers
          bridges={bridges}
          vessel={vessel}
          isVesselConfigured={isConfigured}
          visible={layerVisibility.bridges}
          onBridgePress={handleBridgePress}
        />

        <LockMarkers
          locks={locks}
          vessel={vessel}
          isVesselConfigured={isConfigured}
          visible={layerVisibility.locks}
          onLockPress={handleLockPress}
        />

        <RouteLayer route={plannedRoute} />
        <RouteEndpoints route={plannedRoute} />
      </MapLibreGL.MapView>

      <View style={styles.topLeft} pointerEvents="box-none">
        <VesselStatusBadge />
      </View>

      {!isNavigating && (
        <MapControls
          isFollowingUser={isFollowingUser}
          isLocating={isLocating}
          onLocatePress={handleLocatePress}
          onFiltersPress={() => setShowFilters(true)}
          onRoutePress={() => router.push('/(tabs)/route')}
          isNavigating={isNavigating}
        />
      )}

      {showFilters && (
        <View style={styles.filterOverlay} pointerEvents="box-none">
          <View style={styles.filterPanel} pointerEvents="auto">
            <LayerFilterPanel
              visibility={layerVisibility}
              onToggle={toggleLayer}
              onClose={() => setShowFilters(false)}
            />
          </View>
        </View>
      )}

      <NavigationOverlay navigation={navigation} onStop={stopNavigation} />

      {isDataLoading && (
        <View style={styles.loadingBadge} pointerEvents="none">
          <LoadingOverlay message={t('map_loading')} transparent />
        </View>
      )}

      {isError && !isDataLoading && (
        <View style={styles.errorBadge}>
          <ErrorView
            message={t('map_error_load')}
            onRetry={refetch}
            retryLabel={t('retry')}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  topLeft: {
    position: 'absolute',
    top: 56,
    left: 12,
  },
  filterOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  filterPanel: {
    margin: 12,
    marginBottom: 24,
  },
  loadingBadge: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    pointerEvents: 'none',
  },
  errorBadge: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
});

import React, { useMemo } from 'react';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { Bridge, Lock, Vessel } from '@/domain/types';
import { checkBridgeClearance, checkLockClearance } from '@/domain/utils';
import { MARKER_COLORS } from '@/constants';

// ---------------------------------------------------------------------------
// Bridge Markers
// ---------------------------------------------------------------------------

interface BridgeMarkersProps {
  bridges: Bridge[];
  vessel: Vessel;
  isVesselConfigured: boolean;
  visible: boolean;
  onBridgePress: (bridgeId: string) => void;
}

export function BridgeMarkers({
  bridges,
  vessel,
  isVesselConfigured,
  visible,
  onBridgePress,
}: BridgeMarkersProps) {
  const geojson = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: bridges.map((b) => {
      const clearance = isVesselConfigured ? checkBridgeClearance(vessel, b) : null;
      return {
        type: 'Feature',
        id: b.id,
        geometry: {
          type: 'Point',
          coordinates: [b.coordinate.longitude, b.coordinate.latitude],
        },
        properties: {
          id: b.id,
          name: b.name ?? '',
          heightM: b.clearanceHeightM ?? -1,
          status: clearance?.overall ?? 'unknown',
          closed: b.closed,
        },
      };
    }),
  }), [bridges, vessel, isVesselConfigured]);

  if (!visible) return null;

  return (
    <MapLibreGL.ShapeSource
      id="bridges-source"
      shape={geojson}
      onPress={(e) => {
        const feature = e.features[0];
        if (feature?.properties?.id) {
          onBridgePress(feature.properties.id as string);
        }
      }}
    >
      <MapLibreGL.CircleLayer
        id="bridges-circles"
        style={{
          circleRadius: ['interpolate', ['linear'], ['zoom'], 8, 5, 14, 11],
          circleColor: [
            'match', ['get', 'status'],
            'ok', '#27ae60',
            'caution', '#f39c12',
            'blocked', '#e74c3c',
            MARKER_COLORS.bridge,
          ],
          circleOpacity: ['case', ['get', 'closed'], 0.4, 1.0],
          circleStrokeWidth: 2,
          circleStrokeColor: '#ffffff',
        }}
      />
    </MapLibreGL.ShapeSource>
  );
}

// ---------------------------------------------------------------------------
// Lock Markers
// ---------------------------------------------------------------------------

interface LockMarkersProps {
  locks: Lock[];
  vessel: Vessel;
  isVesselConfigured: boolean;
  visible: boolean;
  onLockPress: (lockId: string) => void;
}

export function LockMarkers({
  locks,
  vessel,
  isVesselConfigured,
  visible,
  onLockPress,
}: LockMarkersProps) {
  const geojson = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: locks.map((l) => {
      const clearance = isVesselConfigured ? checkLockClearance(vessel, l) : null;
      const isOpen = l.operatingHours?.isOpenNow;
      return {
        type: 'Feature',
        id: l.id,
        geometry: {
          type: 'Point',
          coordinates: [l.coordinate.longitude, l.coordinate.latitude],
        },
        properties: {
          id: l.id,
          name: l.name ?? '',
          widthM: l.chamberWidthM ?? -1,
          status: clearance?.overall ?? 'unknown',
          closed: l.closed || isOpen === false,
          openNow: isOpen === true,
        },
      };
    }),
  }), [locks, vessel, isVesselConfigured]);

  if (!visible) return null;

  return (
    <MapLibreGL.ShapeSource
      id="locks-source"
      shape={geojson}
      onPress={(e) => {
        const feature = e.features[0];
        if (feature?.properties?.id) {
          onLockPress(feature.properties.id as string);
        }
      }}
    >
      <MapLibreGL.CircleLayer
        id="locks-circles"
        style={{
          circleRadius: ['interpolate', ['linear'], ['zoom'], 8, 6, 14, 13],
          circleColor: [
            'case',
            ['get', 'closed'], '#94a3b8',
            ['match', ['get', 'status'],
              'ok', '#8e44ad',
              'blocked', '#e74c3c',
              '#8e44ad',
            ],
          ],
          circleOpacity: ['case', ['get', 'closed'], 0.5, 1.0],
          circleStrokeWidth: 2.5,
          circleStrokeColor: '#ffffff',
        }}
      />
    </MapLibreGL.ShapeSource>
  );
}

import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { PlannedRoute } from '@/domain/types';

interface RouteLayerProps {
  route: PlannedRoute | null;
}

export function RouteLayer({ route }: RouteLayerProps) {
  const geojson = useMemo<GeoJSON.FeatureCollection | null>(() => {
    if (!route) return null;
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: route.geometry,
          properties: { id: route.id },
        },
      ],
    };
  }, [route]);

  if (!geojson) return null;

  return (
    <MapLibreGL.ShapeSource id="route-source" shape={geojson}>
      <MapLibreGL.LineLayer
        id="route-shadow"
        style={{
          lineColor: '#000000',
          lineWidth: 7,
          lineOpacity: 0.12,
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />
      <MapLibreGL.LineLayer
        id="route-line"
        style={{
          lineColor: '#0a7abf',
          lineWidth: 5,
          lineOpacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round',
        }}
      />
      <MapLibreGL.LineLayer
        id="route-dots"
        style={{
          lineColor: '#ffffff',
          lineWidth: 2,
          lineOpacity: 0.6,
          lineDasharray: [0, 2],
          lineCap: 'round',
        }}
      />
    </MapLibreGL.ShapeSource>
  );
}

interface RouteEndpointsProps {
  route: PlannedRoute | null;
}

export function RouteEndpoints({ route }: RouteEndpointsProps) {
  if (!route) return null;

  return (
    <>
      <MapLibreGL.PointAnnotation
        id="route-origin"
        coordinate={[route.origin.coordinate.longitude, route.origin.coordinate.latitude]}
      >
        <View style={styles.pin}>
          <Text style={styles.pinText}>A</Text>
        </View>
      </MapLibreGL.PointAnnotation>
      <MapLibreGL.PointAnnotation
        id="route-destination"
        coordinate={[route.destination.coordinate.longitude, route.destination.coordinate.latitude]}
      >
        <View style={[styles.pin, styles.pinDestination]}>
          <Text style={styles.pinText}>B</Text>
        </View>
      </MapLibreGL.PointAnnotation>
    </>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0a7abf',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  pinDestination: {
    backgroundColor: '#e74c3c',
  },
  pinText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});

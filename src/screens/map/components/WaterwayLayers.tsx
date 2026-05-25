import React, { useMemo } from 'react';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { Waterway, DepthSounding } from '@/domain/types';

interface WaterwayLayersProps {
  waterways: Waterway[];
  depths: DepthSounding[];
  showWaterways: boolean;
  showDepths: boolean;
  vesselDraftM: number;
}

export function WaterwayLayers({
  waterways,
  depths,
  showWaterways,
  showDepths,
  vesselDraftM,
}: WaterwayLayersProps) {
  const waterwayGeoJSON = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: waterways.map((ww) => ({
      type: 'Feature',
      id: ww.id,
      geometry: ww.geometry,
      properties: {
        id: ww.id,
        name: ww.name ?? '',
        class: ww.class,
        navigable: ww.navigable,
        depthM: ww.depthM,
      },
    })),
  }), [waterways]);

  const depthGeoJSON = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: depths.map((d) => ({
      type: 'Feature',
      id: d.id,
      geometry: {
        type: 'Point',
        coordinates: [d.coordinate.longitude, d.coordinate.latitude],
      },
      properties: {
        id: d.id,
        depthM: d.depthM,
        status:
          vesselDraftM <= 0
            ? 'unknown'
            : d.depthM >= vesselDraftM + 0.2
            ? 'safe'
            : d.depthM >= vesselDraftM
            ? 'caution'
            : 'danger',
      },
    })),
  }), [depths, vesselDraftM]);

  if (!showWaterways && !showDepths) return null;

  return (
    <>
      {showWaterways && (
        <MapLibreGL.ShapeSource id="waterways-source" shape={waterwayGeoJSON}>
          <MapLibreGL.LineLayer
            id="waterways-bg"
            style={{
              lineColor: '#90c9f1',
              lineWidth: ['interpolate', ['linear'], ['zoom'],
                8, 2,
                12, 6,
                15, 10,
              ],
              lineOpacity: 0.6,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
          <MapLibreGL.LineLayer
            id="waterways-navigable"
            filter={['==', ['get', 'navigable'], true]}
            style={{
              lineColor: '#0a7abf',
              lineWidth: ['interpolate', ['linear'], ['zoom'],
                8, 1.5,
                12, 4,
                15, 7,
              ],
              lineOpacity: 0.9,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        </MapLibreGL.ShapeSource>
      )}

      {showDepths && (
        <MapLibreGL.ShapeSource id="depths-source" shape={depthGeoJSON}>
          <MapLibreGL.CircleLayer
            id="depths-circles"
            style={{
              circleRadius: ['interpolate', ['linear'], ['zoom'], 10, 4, 15, 8],
              circleColor: [
                'match', ['get', 'status'],
                'safe', '#27ae60',
                'caution', '#f39c12',
                'danger', '#e74c3c',
                '#95a5a6',
              ],
              circleOpacity: 0.85,
              circleStrokeWidth: 1.5,
              circleStrokeColor: '#ffffff',
            }}
          />
        </MapLibreGL.ShapeSource>
      )}
    </>
  );
}

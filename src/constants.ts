import type { MapStyle } from '@/domain/types/map.types';
import type { Vessel } from '@/domain/types/vessel.types';

export const MAP_STYLES: Record<MapStyle, string> = {
  navigation: 'https://tiles.openfreemap.org/styles/liberty',
  satellite: 'https://tiles.openfreemap.org/styles/bright',
  outdoors:  'https://tiles.openfreemap.org/styles/bright',
  openstreetmap: 'https://tiles.openfreemap.org/styles/positron',
};

export const OVERPASS_API_URL: string =
  process.env.EXPO_PUBLIC_OVERPASS_API_URL ?? 'https://overpass-api.de/api/interpreter';

export const DEFAULT_MAP_CENTER = {
  latitude: 50.0755,
  longitude: 14.4378,
  zoomLevel: 13,
} as const;

export const DEFAULT_VESSEL: Vessel = {
  name: '',
  heightM: 0,
  widthM: 0,
  draftM: 0,
  lengthM: 0,
  speedKmh: 0,
};

export const STORAGE_KEYS = {
  vessel: 'vessel',
  mapStyle: 'map-style',
  language: 'language',
} as const;

export const SAFETY_MARGINS = {
  heightMarginM: 0.2,
  widthMarginM: 0.5,
  depthMarginM: 0.3,
} as const;

export const MARKER_COLORS = {
  bridge: '#3498db',
  lock: '#8e44ad',
} as const;

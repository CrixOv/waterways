// Mapbox styl URL / inline styl JSON pro OSM
const OSM_STYLE = JSON.stringify({
  version: 8,
  name: 'OpenStreetMap',
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: 'osm-background',
      type: 'raster',
      source: 'osm',
    },
  ],
});

export const MAPBOX_STYLES = {
  navigation: 'mapbox://styles/mapbox/navigation-day-v1',
  navigationNight: 'mapbox://styles/mapbox/navigation-night-v1',
  satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
  outdoors: 'mapbox://styles/mapbox/outdoors-v12',
  openstreetmap: OSM_STYLE,
} as const;

// Výchozí středobod mapy – střed Evropy (Česká republika)
export const DEFAULT_MAP_CENTER = {
  latitude: 50.0755,
  longitude: 14.4378,
  zoomLevel: 7,
} as const;

// Barvy hloubky vody
export const DEPTH_COLORS = {
  safe: '#27ae60',
  caution: '#f39c12',
  danger: '#e74c3c',
  unknown: '#95a5a6',
} as const;

// Barvy POI markerů
export const MARKER_COLORS = {
  bridge: '#e67e22',
  lock: '#8e44ad',
  waypoint: '#2980b9',
  destination: '#e74c3c',
  origin: '#27ae60',
} as const;

// Limity pro výpočty bezpečnosti
export const SAFETY_MARGINS = {
  heightMarginM: 0.3,   // 30 cm bezpečnostní rezerva pro výšku
  depthMarginM: 0.2,    // 20 cm bezpečnostní rezerva pro ponor
  widthMarginM: 0.5,    // 50 cm bezpečnostní rezerva pro šířku
} as const;

// Maximální vzdálenost pro načítání OSM dat (v metrech)
export const OSM_FETCH_RADIUS_M = 50_000; // 50 km

// Výchozí parametry lodi (nula = nenastaveno)
export const DEFAULT_VESSEL = {
  name: '',
  heightM: 0,
  widthM: 0,
  draftM: 0,
  lengthM: 0,
  speedKmh: 10,
} as const;

// MMKV storage klíče
export const STORAGE_KEYS = {
  vessel: 'vessel_params',
  mapStyle: 'map_style',
  language: 'app_language',
  layerVisibility: 'layer_visibility',
} as const;

// Overpass API
export const OVERPASS_API_URL =
  process.env.EXPO_PUBLIC_OVERPASS_API_URL ?? 'https://overpass.openstreetmap.fr/api/interpreter';

// Mapbox access token
export const MAPBOX_ACCESS_TOKEN =
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? '';

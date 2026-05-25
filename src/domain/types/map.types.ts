import { Coordinate } from './geo.types';

/**
 * Viditelnost vrstev na mapě
 */
export interface LayerVisibility {
  waterways: boolean;
  depths: boolean;
  bridges: boolean;
  locks: boolean;
}

/**
 * Stav výřezu mapy
 */
export interface MapViewport {
  center: Coordinate;
  zoomLevel: number;
}

/**
 * Styl mapy
 */
export type MapStyle = 'navigation' | 'satellite' | 'outdoors' | 'openstreetmap';

/**
 * Vybraný POI na mapě (most nebo komora)
 */
export type SelectedPoi =
  | { type: 'bridge'; id: string }
  | { type: 'lock'; id: string }
  | null;

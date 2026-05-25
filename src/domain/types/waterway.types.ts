import { Coordinate, GeoLineString } from './geo.types';

/**
 * Kategorie vodní cesty
 */
export type WaterwayClass =
  | 'river'        // řeka
  | 'canal'        // kanál
  | 'stream'       // potok
  | 'drain'        // odvodňovací kanál
  | 'navigable'    // splavná vodní cesta (obecně)
  | 'other';

/**
 * Segment vodní cesty z OSM
 */
export interface Waterway {
  /** OSM ID */
  id: string;
  /** Název vodní cesty */
  name: string | null;
  /** Kategorie */
  class: WaterwayClass;
  /** Geometrie trasy */
  geometry: GeoLineString;
  /** Průměrná hloubka v metrech (pokud je v OSM) */
  depthM: number | null;
  /** Šířka vodní cesty v metrech (pokud je v OSM) */
  widthM: number | null;
  /** Maximální povolená rychlost v km/h */
  maxSpeedKmh: number | null;
  /** Zda je vodní cesta splavná */
  navigable: boolean;
  /** OSM tagy (raw) */
  tags: Record<string, string>;
}

/**
 * Měření hloubky v konkrétním bodě
 */
export interface DepthSounding {
  id: string;
  coordinate: Coordinate;
  depthM: number;
  /** Datum měření */
  measuredAt: string | null;
  /** Zdroj dat */
  source: string | null;
}

/**
 * Status hloubky vůči ponoru lodi
 */
export type DepthStatus = 'safe' | 'caution' | 'danger' | 'unknown';

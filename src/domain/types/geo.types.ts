/**
 * Geografické souřadnice
 */
export interface Coordinate {
  latitude: number;
  longitude: number;
}

/**
 * Geografické souřadnice s nadmořskou výškou
 */
export interface CoordinateWithAltitude extends Coordinate {
  altitude?: number;
}

/**
 * Ohraničující obdélník (bounding box)
 */
export interface BoundingBox {
  minLat: number;
  minLon: number;
  maxLat: number;
  maxLon: number;
}

/**
 * GeoJSON Point
 */
export interface GeoPoint {
  type: 'Point';
  coordinates: [longitude: number, latitude: number];
}

/**
 * GeoJSON LineString
 */
export interface GeoLineString {
  type: 'LineString';
  coordinates: Array<[longitude: number, latitude: number]>;
}

/**
 * GeoJSON Feature
 */
export interface GeoFeature<G, P = Record<string, unknown>> {
  type: 'Feature';
  geometry: G;
  properties: P;
}

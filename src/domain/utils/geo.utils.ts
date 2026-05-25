import { Coordinate, BoundingBox } from '@/domain/types';

const EARTH_RADIUS_M = 6_371_000;

/**
 * Haversine vzdálenost mezi dvěma souřadnicemi v metrech.
 */
export function distanceBetween(a: Coordinate, b: Coordinate): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLon * sinLon;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/**
 * Bearing (azimut) z bodu A do bodu B ve stupních (0–360).
 */
export function bearingBetween(a: Coordinate, b: Coordinate): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Vytvoří bounding box kolem středového bodu s poloměrem v metrech.
 */
export function createBoundingBox(
  center: Coordinate,
  radiusM: number,
): BoundingBox {
  const latDelta = (radiusM / EARTH_RADIUS_M) * (180 / Math.PI);
  const lonDelta =
    latDelta / Math.cos((center.latitude * Math.PI) / 180);

  return {
    minLat: center.latitude - latDelta,
    maxLat: center.latitude + latDelta,
    minLon: center.longitude - lonDelta,
    maxLon: center.longitude + lonDelta,
  };
}

/**
 * Rozšíří bounding box o jiný bounding box.
 */
export function expandBoundingBox(a: BoundingBox, b: BoundingBox): BoundingBox {
  return {
    minLat: Math.min(a.minLat, b.minLat),
    maxLat: Math.max(a.maxLat, b.maxLat),
    minLon: Math.min(a.minLon, b.minLon),
    maxLon: Math.max(a.maxLon, b.maxLon),
  };
}

/**
 * Zkontroluje, zda je souřadnice uvnitř bounding boxu.
 */
export function isWithinBoundingBox(
  coord: Coordinate,
  bbox: BoundingBox,
): boolean {
  return (
    coord.latitude >= bbox.minLat &&
    coord.latitude <= bbox.maxLat &&
    coord.longitude >= bbox.minLon &&
    coord.longitude <= bbox.maxLon
  );
}

/**
 * Vzdálenost bodu od trasy (pole souřadnic) v metrech.
 * Vrací vzdálenost od nejbližšího segmentu trasy.
 */
export function distanceFromRoute(
  point: Coordinate,
  routeCoords: Coordinate[],
): number {
  if (routeCoords.length === 0) return Infinity;
  if (routeCoords.length === 1) return distanceBetween(point, routeCoords[0]);

  let minDistance = Infinity;
  for (let i = 0; i < routeCoords.length - 1; i++) {
    const d = distanceToSegment(point, routeCoords[i], routeCoords[i + 1]);
    if (d < minDistance) minDistance = d;
  }
  return minDistance;
}

/**
 * Vzdálenost bodu od úsečky (segment) v metrech.
 */
function distanceToSegment(
  point: Coordinate,
  segStart: Coordinate,
  segEnd: Coordinate,
): number {
  const d1 = distanceBetween(point, segStart);
  const d2 = distanceBetween(point, segEnd);
  const segLen = distanceBetween(segStart, segEnd);

  if (segLen < 1) return d1; // degenerovaný segment

  // Projekce bodu na úsečku (zjednodušená 2D aproximace)
  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.latitude - segStart.latitude) * (segEnd.latitude - segStart.latitude) +
        (point.longitude - segStart.longitude) *
          (segEnd.longitude - segStart.longitude)) /
        (Math.pow(segEnd.latitude - segStart.latitude, 2) +
          Math.pow(segEnd.longitude - segStart.longitude, 2)),
    ),
  );

  const proj: Coordinate = {
    latitude: segStart.latitude + t * (segEnd.latitude - segStart.latitude),
    longitude: segStart.longitude + t * (segEnd.longitude - segStart.longitude),
  };

  return distanceBetween(point, proj);
}

/**
 * Interpoluje polohu na trase pro danou vzdálenost od startu.
 */
export function interpolateRoutePosition(
  routeCoords: Coordinate[],
  targetDistanceM: number,
): Coordinate | null {
  if (routeCoords.length === 0) return null;

  let accumulated = 0;
  for (let i = 0; i < routeCoords.length - 1; i++) {
    const segLen = distanceBetween(routeCoords[i], routeCoords[i + 1]);
    if (accumulated + segLen >= targetDistanceM) {
      const t = (targetDistanceM - accumulated) / segLen;
      return {
        latitude:
          routeCoords[i].latitude +
          t * (routeCoords[i + 1].latitude - routeCoords[i].latitude),
        longitude:
          routeCoords[i].longitude +
          t * (routeCoords[i + 1].longitude - routeCoords[i].longitude),
      };
    }
    accumulated += segLen;
  }
  return routeCoords[routeCoords.length - 1];
}

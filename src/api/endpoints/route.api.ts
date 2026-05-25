import { Coordinate, PlannedRoute, RouteWaypoint, RouteStep, RouteWarning, ManeuverType } from '@/domain/types';
import { BoundingBox, Waterway, Bridge, Lock } from '@/domain/types';
import { fetchWaterways, fetchBridges, fetchLocks } from './waterways.api';
import { distanceBetween, createBoundingBox, expandBoundingBox } from '@/domain/utils';
import { checkBridgeClearance, checkLockClearance } from '@/domain/utils';
import { useVesselStore } from '@/store/vessel.store';

/**
 * Rozšíří bounding box tak, aby pokryl oba body trasy + buffer.
 */
function routeBoundingBox(origin: Coordinate, destination: Coordinate): BoundingBox {
  const BUFFER_M = 10_000; // 10 km buffer kolem trasy
  const bboxOrigin = createBoundingBox(origin, BUFFER_M);
  const bboxDest = createBoundingBox(destination, BUFFER_M);
  return expandBoundingBox(bboxOrigin, bboxDest);
}

/**
 * Jednoduchý greedy routing podél vodních cest.
 * Najde nejbližší vodní cestu ke startu a cíli a sestaví trasu.
 *
 * Poznámka: Pro produkci by bylo vhodné použít OSRM nebo vlastní
 * graph-based routing engine. Tato implementace je zjednodušená.
 */
export async function planRoute(
  origin: Coordinate,
  destination: Coordinate,
  signal?: AbortSignal,
): Promise<PlannedRoute> {
  const bbox = routeBoundingBox(origin, destination);

  // Načteme data paralelně
  const [waterways, bridges, locks] = await Promise.all([
    fetchWaterways(bbox, signal),
    fetchBridges(bbox, signal),
    fetchLocks(bbox, signal),
  ]);

  const vessel = useVesselStore.getState().vessel;

  // Sestavíme souřadnice trasy (zjednodušeně: přímá čára přes nejbližší waterway body)
  const routeCoords = buildSimpleRoute(origin, destination, waterways);
  const totalDistanceM = calcRouteDistance(routeCoords);

  // Zjistíme varování na trase
  const warnings = buildWarnings(routeCoords, bridges, locks, vessel);

  // Filtrujeme mosty a komory, které jsou na trase
  const routeBridges = findPoiNearRoute(routeCoords, bridges, 200);
  const routeLocks = findPoiNearRoute(routeCoords, locks, 200);

  // Sestavíme navigační kroky
  const steps = buildNavigationSteps(routeCoords, routeLocks, routeBridges);

  // Odhadovaný čas: vzdálenost / rychlost lodi
  const speedMs = (vessel.speedKmh * 1000) / 3600;
  const estimatedDurationS = speedMs > 0 ? totalDistanceM / speedMs : 0;

  const originWaypoint: RouteWaypoint = {
    id: 'origin',
    coordinate: origin,
    name: 'Výchozí bod',
    order: 0,
  };

  const destinationWaypoint: RouteWaypoint = {
    id: 'destination',
    coordinate: destination,
    name: 'Cílový bod',
    order: 1,
  };

  return {
    id: `route-${Date.now()}`,
    origin: originWaypoint,
    destination: destinationWaypoint,
    waypoints: [],
    geometry: {
      type: 'LineString',
      coordinates: routeCoords.map((c) => [c.longitude, c.latitude]),
    },
    totalDistanceM,
    estimatedDurationS,
    steps,
    warnings,
    locks: routeLocks,
    bridges: routeBridges,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Sestaví zjednodušenou trasu podél nejbližších vodních cest.
 * Interpoluje body podél waterway geometrie od startu k cíli.
 */
function buildSimpleRoute(
  origin: Coordinate,
  destination: Coordinate,
  waterways: Waterway[],
): Coordinate[] {
  if (waterways.length === 0) {
    // Fallback: přímá čára (open water)
    return [origin, destination];
  }

  // Najdeme waterway segment nejblíže origin
  let bestWayCoords: Coordinate[] = [];
  let minDist = Infinity;

  for (const ww of waterways) {
    const coords = ww.geometry.coordinates.map(([lon, lat]) => ({
      latitude: lat,
      longitude: lon,
    }));
    if (coords.length < 2) continue;

    const dStart = distanceBetween(origin, coords[0]);
    const dEnd = distanceBetween(origin, coords[coords.length - 1]);
    const d = Math.min(dStart, dEnd);

    if (d < minDist) {
      minDist = d;
      bestWayCoords = dStart <= dEnd ? coords : [...coords].reverse();
    }
  }

  if (bestWayCoords.length === 0) return [origin, destination];

  // Přidáme origin → waterway start → waterway end → destination
  return [origin, ...bestWayCoords, destination];
}

function calcRouteDistance(coords: Coordinate[]): number {
  let total = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    total += distanceBetween(coords[i], coords[i + 1]);
  }
  return total;
}

function findPoiNearRoute<T extends { coordinate: Coordinate }>(
  routeCoords: Coordinate[],
  pois: T[],
  maxDistanceM: number,
): T[] {
  return pois.filter((poi) => {
    return routeCoords.some(
      (coord) => distanceBetween(coord, poi.coordinate) <= maxDistanceM,
    );
  });
}

function buildWarnings(
  routeCoords: Coordinate[],
  bridges: Bridge[],
  locks: Lock[],
  vessel: import('@/domain/types').Vessel,
): RouteWarning[] {
  const warnings: RouteWarning[] = [];

  // Varování pro mosty na trase
  const nearBridges = findPoiNearRoute(routeCoords, bridges, 200);
  for (const bridge of nearBridges) {
    const clearance = checkBridgeClearance(vessel, bridge);

    if (clearance.overall === 'blocked') {
      warnings.push({
        id: `warn-bridge-${bridge.id}`,
        type: 'low_bridge',
        severity: 'danger',
        coordinate: bridge.coordinate,
        distanceFromStartM: distanceBetween(routeCoords[0], bridge.coordinate),
        messageKey: 'route_warning_bridge',
        bridge,
      });
    } else if (clearance.overall === 'caution') {
      warnings.push({
        id: `warn-bridge-caution-${bridge.id}`,
        type: 'low_bridge',
        severity: 'caution',
        coordinate: bridge.coordinate,
        distanceFromStartM: distanceBetween(routeCoords[0], bridge.coordinate),
        messageKey: 'route_warning_bridge',
        bridge,
      });
    }
  }

  // Varování pro zavřené komory
  const nearLocks = findPoiNearRoute(routeCoords, locks, 200);
  for (const lock of nearLocks) {
    const clearance = checkLockClearance(vessel, lock);
    const isClosed =
      lock.closed ||
      lock.operatingHours?.isOpenNow === false;

    if (isClosed) {
      warnings.push({
        id: `warn-lock-closed-${lock.id}`,
        type: 'lock_closed',
        severity: 'danger',
        coordinate: lock.coordinate,
        distanceFromStartM: distanceBetween(routeCoords[0], lock.coordinate),
        messageKey: 'lock_closed',
        lock,
      });
    } else if (clearance.overall === 'blocked') {
      warnings.push({
        id: `warn-lock-size-${lock.id}`,
        type: 'narrow_passage',
        severity: 'danger',
        coordinate: lock.coordinate,
        distanceFromStartM: distanceBetween(routeCoords[0], lock.coordinate),
        messageKey: 'route_warning_lock',
        lock,
      });
    } else {
      // Informační varování – komora na trase
      warnings.push({
        id: `warn-lock-info-${lock.id}`,
        type: 'lock',
        severity: 'info',
        coordinate: lock.coordinate,
        distanceFromStartM: distanceBetween(routeCoords[0], lock.coordinate),
        messageKey: 'route_warning_lock',
        lock,
      });
    }
  }

  // Seřadíme varování dle vzdálenosti od startu
  return warnings.sort((a, b) => a.distanceFromStartM - b.distanceFromStartM);
}

function buildNavigationSteps(
  routeCoords: Coordinate[],
  locks: Lock[],
  bridges: Bridge[],
): RouteStep[] {
  const steps: RouteStep[] = [];
  const speedMs = 10 * 1000 / 3600; // 10 km/h výchozí

  steps.push({
    id: 'step-depart',
    maneuver: 'depart',
    instructionKey: 'nav_title',
    coordinate: routeCoords[0],
    distanceM: 0,
    durationS: 0,
    waterwayName: null,
  });

  // Vložíme kroky pro komory
  for (const lock of locks) {
    const dist = distanceBetween(routeCoords[0], lock.coordinate);
    steps.push({
      id: `step-lock-enter-${lock.id}`,
      maneuver: 'enter_lock',
      instructionKey: 'nav_approaching_lock',
      coordinate: lock.coordinate,
      distanceM: dist,
      durationS: dist / speedMs,
      waterwayName: lock.name,
    });
  }

  // Vložíme kroky pro mosty
  for (const bridge of bridges) {
    const dist = distanceBetween(routeCoords[0], bridge.coordinate);
    steps.push({
      id: `step-bridge-${bridge.id}`,
      maneuver: 'pass_bridge',
      instructionKey: 'nav_approaching_bridge',
      coordinate: bridge.coordinate,
      distanceM: dist,
      durationS: dist / speedMs,
      waterwayName: bridge.name,
    });
  }

  // Seřadíme dle vzdálenosti
  steps.sort((a, b) => a.distanceM - b.distanceM);

  // Přidáme arrive krok
  const totalDist = calcRouteDistance(routeCoords);
  steps.push({
    id: 'step-arrive',
    maneuver: 'arrive',
    instructionKey: 'nav_arrived',
    coordinate: routeCoords[routeCoords.length - 1],
    distanceM: totalDist,
    durationS: totalDist / speedMs,
    waterwayName: null,
  });

  return steps;
}

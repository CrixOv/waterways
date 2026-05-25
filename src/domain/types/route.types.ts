import { Coordinate, GeoLineString } from './geo.types';
import { Bridge } from './bridge.types';
import { Lock } from './lock.types';

/**
 * Typ varování na trase
 */
export type RouteWarningType =
  | 'low_bridge'        // nízký most
  | 'shallow_water'     // mělčina
  | 'lock'              // plavební komora (informace, ne chyba)
  | 'lock_closed'       // zavřená komora
  | 'narrow_passage'    // úzký průjezd
  | 'speed_limit';      // omezení rychlosti

/**
 * Závažnost varování
 */
export type WarningSeverity = 'info' | 'caution' | 'danger';

/**
 * Varování na trase
 */
export interface RouteWarning {
  id: string;
  type: RouteWarningType;
  severity: WarningSeverity;
  /** Poloha na trase */
  coordinate: Coordinate;
  /** Vzdálenost od začátku trasy v metrech */
  distanceFromStartM: number;
  /** Popis varování (lokalizovaný klíč) */
  messageKey: string;
  /** Data spojená s varováním (most / komora) */
  bridge?: Bridge;
  lock?: Lock;
}

/**
 * Bod trasy (waypoint)
 */
export interface RouteWaypoint {
  id: string;
  coordinate: Coordinate;
  /** Zobrazovaný název bodu */
  name: string;
  /** Pořadí na trase (0 = start, poslední = cíl) */
  order: number;
}

/**
 * Manévr pro navigaci
 */
export type ManeuverType =
  | 'depart'
  | 'arrive'
  | 'turn_left'
  | 'turn_right'
  | 'straight'
  | 'slight_left'
  | 'slight_right'
  | 'u_turn'
  | 'enter_lock'
  | 'exit_lock'
  | 'pass_bridge';

/**
 * Krok navigace (turn-by-turn instrukce)
 */
export interface RouteStep {
  id: string;
  maneuver: ManeuverType;
  /** Instrukce (lokalizovaný klíč) */
  instructionKey: string;
  /** Poloha manévru */
  coordinate: Coordinate;
  /** Vzdálenost tohoto kroku v metrech */
  distanceM: number;
  /** Odhadovaný čas kroku v sekundách */
  durationS: number;
  /** Název vodní cesty na tomto úseku */
  waterwayName: string | null;
}

/**
 * Naplánovaná trasa
 */
export interface PlannedRoute {
  id: string;
  /** Výchozí bod */
  origin: RouteWaypoint;
  /** Cílový bod */
  destination: RouteWaypoint;
  /** Mezilehlé body */
  waypoints: RouteWaypoint[];
  /** Geometrie trasy */
  geometry: GeoLineString;
  /** Celková vzdálenost v metrech */
  totalDistanceM: number;
  /** Odhadovaný celkový čas plavby v sekundách */
  estimatedDurationS: number;
  /** Kroky navigace */
  steps: RouteStep[];
  /** Varování na trase */
  warnings: RouteWarning[];
  /** Plavební komory na trase */
  locks: Lock[];
  /** Mosty na trase */
  bridges: Bridge[];
  /** Čas vytvoření trasy */
  createdAt: string;
}

/**
 * Stav aktivní navigace
 */
export interface NavigationState {
  /** Zda navigace právě probíhá */
  isActive: boolean;
  /** Aktuální trasa */
  route: PlannedRoute | null;
  /** Aktuální krok navigace */
  currentStepIndex: number;
  /** Zbývající vzdálenost do cíle v metrech */
  remainingDistanceM: number;
  /** Zbývající čas do cíle v sekundách */
  remainingDurationS: number;
  /** Odhadovaný čas příjezdu (ISO string) */
  estimatedArrivalAt: string | null;
  /** Aktuální poloha uživatele */
  currentPosition: Coordinate | null;
  /** Zda uživatel vybočil z trasy */
  isOffRoute: boolean;
  /** Vzdálenost od trasy v metrech (pokud vybočil) */
  offRouteDistanceM: number;
}

/**
 * Vstup pro plánování trasy
 */
export interface RoutePlanRequest {
  origin: Coordinate;
  destination: Coordinate;
  waypoints?: Coordinate[];
}

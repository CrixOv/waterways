import { create } from 'zustand';
import {
  PlannedRoute,
  NavigationState,
  Coordinate,
  RouteStep,
} from '@/domain/types';
import { distanceBetween, distanceFromRoute, calculateEta } from '@/domain/utils';

const OFF_ROUTE_THRESHOLD_M = 100; // 100 m od trasy = vybočení

interface RouteStore {
  /** Naplánovaná trasa (null = žádná) */
  plannedRoute: PlannedRoute | null;
  /** Stav aktivní navigace */
  navigation: NavigationState;
  /** Výchozí bod zadaný uživatelem */
  originInput: Coordinate | null;
  /** Cílový bod zadaný uživatelem */
  destinationInput: Coordinate | null;

  // Akce – plánování
  setPlannedRoute: (route: PlannedRoute) => void;
  clearRoute: () => void;
  setOriginInput: (coord: Coordinate | null) => void;
  setDestinationInput: (coord: Coordinate | null) => void;

  // Akce – navigace
  startNavigation: () => void;
  stopNavigation: () => void;
  updatePosition: (position: Coordinate) => void;
}

const initialNavigation: NavigationState = {
  isActive: false,
  route: null,
  currentStepIndex: 0,
  remainingDistanceM: 0,
  remainingDurationS: 0,
  estimatedArrivalAt: null,
  currentPosition: null,
  isOffRoute: false,
  offRouteDistanceM: 0,
};

export const useRouteStore = create<RouteStore>((set, get) => ({
  plannedRoute: null,
  navigation: initialNavigation,
  originInput: null,
  destinationInput: null,

  // --- Plánování ---

  setPlannedRoute: (route) =>
    set({
      plannedRoute: route,
      navigation: { ...initialNavigation, route },
    }),

  clearRoute: () =>
    set({
      plannedRoute: null,
      navigation: initialNavigation,
      originInput: null,
      destinationInput: null,
    }),

  setOriginInput: (originInput) => set({ originInput }),
  setDestinationInput: (destinationInput) => set({ destinationInput }),

  // --- Navigace ---

  startNavigation: () => {
    const { plannedRoute } = get();
    if (!plannedRoute) return;

    const speedMs = (10 * 1000) / 3600; // fallback 10 km/h
    set({
      navigation: {
        isActive: true,
        route: plannedRoute,
        currentStepIndex: 0,
        remainingDistanceM: plannedRoute.totalDistanceM,
        remainingDurationS: plannedRoute.estimatedDurationS,
        estimatedArrivalAt: calculateEta(plannedRoute.estimatedDurationS),
        currentPosition: null,
        isOffRoute: false,
        offRouteDistanceM: 0,
      },
    });
  },

  stopNavigation: () =>
    set((state) => ({
      navigation: {
        ...initialNavigation,
        route: state.plannedRoute,
      },
    })),

  updatePosition: (position) => {
    const { navigation } = get();
    if (!navigation.isActive || !navigation.route) return;

    const routeCoords: Coordinate[] =
      navigation.route.geometry.coordinates.map(([lon, lat]) => ({
        latitude: lat,
        longitude: lon,
      }));

    // Vzdálenost od trasy
    const offRouteDist = distanceFromRoute(position, routeCoords);
    const isOffRoute = offRouteDist > OFF_ROUTE_THRESHOLD_M;

    // Zbývající vzdálenost – najdeme nejbližší bod na trase
    let minDist = Infinity;
    let closestIdx = 0;
    for (let i = 0; i < routeCoords.length; i++) {
      const d = distanceBetween(position, routeCoords[i]);
      if (d < minDist) {
        minDist = d;
        closestIdx = i;
      }
    }

    // Zbývající vzdálenost od nejbližšího bodu do konce trasy
    let remainingDistanceM = 0;
    for (let i = closestIdx; i < routeCoords.length - 1; i++) {
      remainingDistanceM += distanceBetween(routeCoords[i], routeCoords[i + 1]);
    }

    // Aktuální krok navigace
    const steps = navigation.route.steps;
    let currentStepIndex = navigation.currentStepIndex;
    for (let i = currentStepIndex; i < steps.length - 1; i++) {
      const stepDist = distanceBetween(position, steps[i].coordinate);
      if (stepDist < 50) {
        // jsme blíže k dalšímu kroku než 50 m → posuneme se
        currentStepIndex = Math.min(i + 1, steps.length - 1);
      }
    }

    // Aktualizace ETA
    const vessel = require('@/store/vessel.store').useVesselStore.getState().vessel;
    const speedMs = (vessel.speedKmh * 1000) / 3600;
    const remainingDurationS = speedMs > 0 ? remainingDistanceM / speedMs : 0;
    const estimatedArrivalAt = calculateEta(remainingDurationS);

    set({
      navigation: {
        ...navigation,
        currentPosition: position,
        currentStepIndex,
        remainingDistanceM,
        remainingDurationS,
        estimatedArrivalAt,
        isOffRoute,
        offRouteDistanceM: offRouteDist,
      },
    });
  },
}));

// ---------------------------------------------------------------------------
// Selektory
// ---------------------------------------------------------------------------

/** Aktuální krok navigace */
export const selectCurrentStep = (state: RouteStore): RouteStep | null => {
  const { navigation } = state;
  if (!navigation.isActive || !navigation.route) return null;
  return navigation.route.steps[navigation.currentStepIndex] ?? null;
};

/** Zda existuje naplánovaná trasa */
export const selectHasRoute = (state: RouteStore): boolean =>
  state.plannedRoute !== null;

/** Zda navigace právě probíhá */
export const selectIsNavigating = (state: RouteStore): boolean =>
  state.navigation.isActive;

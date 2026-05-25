import { act } from 'react';
import { useRouteStore, selectCurrentStep, selectHasRoute, selectIsNavigating } from '@/store/route.store';
import { PlannedRoute, Coordinate } from '@/domain/types';

// Mock vessel store pro ETA výpočty
jest.mock('@/store/vessel.store', () => ({
  useVesselStore: {
    getState: () => ({
      vessel: { speedKmh: 10, heightM: 3, widthM: 4, draftM: 1, lengthM: 12, name: 'Test' },
    }),
  },
}));

const mockRoute: PlannedRoute = {
  id: 'route-test-1',
  origin: {
    id: 'origin',
    coordinate: { latitude: 50.0, longitude: 14.0 },
    name: 'Start',
    order: 0,
  },
  destination: {
    id: 'destination',
    coordinate: { latitude: 50.5, longitude: 14.5 },
    name: 'Cíl',
    order: 1,
  },
  waypoints: [],
  geometry: {
    type: 'LineString',
    coordinates: [
      [14.0, 50.0],
      [14.25, 50.25],
      [14.5, 50.5],
    ],
  },
  totalDistanceM: 60_000,
  estimatedDurationS: 21_600, // 6 hodin při 10 km/h
  steps: [
    {
      id: 'step-depart',
      maneuver: 'depart',
      instructionKey: 'nav_title',
      coordinate: { latitude: 50.0, longitude: 14.0 },
      distanceM: 0,
      durationS: 0,
      waterwayName: null,
    },
    {
      id: 'step-arrive',
      maneuver: 'arrive',
      instructionKey: 'nav_arrived',
      coordinate: { latitude: 50.5, longitude: 14.5 },
      distanceM: 60_000,
      durationS: 21_600,
      waterwayName: null,
    },
  ],
  warnings: [],
  locks: [],
  bridges: [],
  createdAt: new Date().toISOString(),
};

describe('useRouteStore – plánování', () => {
  beforeEach(() => {
    useRouteStore.setState({
      plannedRoute: null,
      navigation: {
        isActive: false,
        route: null,
        currentStepIndex: 0,
        remainingDistanceM: 0,
        remainingDurationS: 0,
        estimatedArrivalAt: null,
        currentPosition: null,
        isOffRoute: false,
        offRouteDistanceM: 0,
      },
      originInput: null,
      destinationInput: null,
    });
  });

  it('výchozí stav – žádná trasa', () => {
    expect(selectHasRoute(useRouteStore.getState())).toBe(false);
    expect(selectIsNavigating(useRouteStore.getState())).toBe(false);
  });

  it('setPlannedRoute uloží trasu', () => {
    act(() => {
      useRouteStore.getState().setPlannedRoute(mockRoute);
    });
    expect(selectHasRoute(useRouteStore.getState())).toBe(true);
    expect(useRouteStore.getState().plannedRoute?.id).toBe('route-test-1');
  });

  it('clearRoute vymaže trasu i navigaci', () => {
    act(() => {
      useRouteStore.getState().setPlannedRoute(mockRoute);
      useRouteStore.getState().startNavigation();
      useRouteStore.getState().clearRoute();
    });
    expect(selectHasRoute(useRouteStore.getState())).toBe(false);
    expect(selectIsNavigating(useRouteStore.getState())).toBe(false);
    expect(useRouteStore.getState().originInput).toBeNull();
    expect(useRouteStore.getState().destinationInput).toBeNull();
  });

  it('setOriginInput / setDestinationInput ukládá body', () => {
    const origin: Coordinate = { latitude: 50.0, longitude: 14.0 };
    const dest: Coordinate = { latitude: 50.5, longitude: 14.5 };
    act(() => {
      useRouteStore.getState().setOriginInput(origin);
      useRouteStore.getState().setDestinationInput(dest);
    });
    expect(useRouteStore.getState().originInput).toEqual(origin);
    expect(useRouteStore.getState().destinationInput).toEqual(dest);
  });
});

describe('useRouteStore – navigace', () => {
  beforeEach(() => {
    useRouteStore.setState({
      plannedRoute: mockRoute,
      navigation: {
        isActive: false,
        route: mockRoute,
        currentStepIndex: 0,
        remainingDistanceM: mockRoute.totalDistanceM,
        remainingDurationS: mockRoute.estimatedDurationS,
        estimatedArrivalAt: null,
        currentPosition: null,
        isOffRoute: false,
        offRouteDistanceM: 0,
      },
      originInput: null,
      destinationInput: null,
    });
  });

  it('startNavigation aktivuje navigaci', () => {
    act(() => {
      useRouteStore.getState().startNavigation();
    });
    expect(selectIsNavigating(useRouteStore.getState())).toBe(true);
    expect(useRouteStore.getState().navigation.estimatedArrivalAt).not.toBeNull();
  });

  it('startNavigation bez trasy nic neudělá', () => {
    useRouteStore.setState({ plannedRoute: null });
    act(() => {
      useRouteStore.getState().startNavigation();
    });
    expect(selectIsNavigating(useRouteStore.getState())).toBe(false);
  });

  it('stopNavigation deaktivuje navigaci', () => {
    act(() => {
      useRouteStore.getState().startNavigation();
      useRouteStore.getState().stopNavigation();
    });
    expect(selectIsNavigating(useRouteStore.getState())).toBe(false);
  });

  it('selectCurrentStep vrátí první krok po startu', () => {
    act(() => {
      useRouteStore.getState().startNavigation();
    });
    const step = selectCurrentStep(useRouteStore.getState());
    expect(step).not.toBeNull();
    expect(step!.maneuver).toBe('depart');
  });

  it('updatePosition aktualizuje polohu', () => {
    act(() => {
      useRouteStore.getState().startNavigation();
      useRouteStore.getState().updatePosition({ latitude: 50.0, longitude: 14.0 });
    });
    const nav = useRouteStore.getState().navigation;
    expect(nav.currentPosition).toEqual({ latitude: 50.0, longitude: 14.0 });
  });

  it('updatePosition detekuje vybočení z trasy', () => {
    act(() => {
      useRouteStore.getState().startNavigation();
      // Poloha daleko od trasy
      useRouteStore.getState().updatePosition({ latitude: 51.0, longitude: 15.0 });
    });
    const nav = useRouteStore.getState().navigation;
    expect(nav.isOffRoute).toBe(true);
    expect(nav.offRouteDistanceM).toBeGreaterThan(100);
  });
});

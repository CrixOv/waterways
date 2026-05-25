import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { RouteScreen } from '@/screens/route/RouteScreen';
import { useRouteStore } from '@/store/route.store';
import { useVesselStore } from '@/store/vessel.store';
import { usePlanRoute } from '@/api/hooks/usePlanRoute';

// Mocks
jest.mock('@/store/route.store');
jest.mock('@/store/vessel.store');
jest.mock('@/api/hooks/usePlanRoute');
jest.mock('@/hooks/useLocation', () => ({
  useLocation: () => ({ coordinate: { latitude: 50.0, longitude: 14.0 } }),
}));
jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

const mockRouteStore = {
  originInput: null,
  destinationInput: null,
  plannedRoute: null,
  setOriginInput: jest.fn(),
  setDestinationInput: jest.fn(),
  setPlannedRoute: jest.fn(),
  clearRoute: jest.fn(),
  startNavigation: jest.fn(),
  navigation: { isActive: false },
};

describe('RouteScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useRouteStore as unknown as jest.Mock).mockImplementation((selector) => {
      if (selector) return selector(mockRouteStore);
      return mockRouteStore;
    });

    (useVesselStore as unknown as jest.Mock).mockReturnValue({
      isConfigured: true,
      vessel: { speedKmh: 10, heightM: 3, widthM: 4, draftM: 1, lengthM: 12, name: 'Test' },
    });

    (usePlanRoute as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(null),
      isPending: false,
      isError: false,
      error: null,
    });
  });

  it('renderuje obrazovku trasy', () => {
    const { getByTestId } = render(<RouteScreen />);
    expect(getByTestId('route-screen')).toBeTruthy();
  });

  it('zobrazí tlačítko pro plánování trasy', () => {
    const { getByTestId } = render(<RouteScreen />);
    expect(getByTestId('route-plan-btn')).toBeTruthy();
  });

  it('tlačítko plan je disabled bez zadaných bodů', () => {
    const { getByTestId } = render(<RouteScreen />);
    const btn = getByTestId('route-plan-btn');
    expect(btn.props.accessibilityState?.disabled).toBe(true);
  });

  it('zobrazí tlačítko "použít moji polohu" pro origin', () => {
    const { getByTestId } = render(<RouteScreen />);
    expect(getByTestId('route-origin-input-locate')).toBeTruthy();
  });

  it('klik na "moje poloha" nastaví origin', () => {
    const { getByTestId } = render(<RouteScreen />);
    fireEvent.press(getByTestId('route-origin-input-locate'));
    expect(mockRouteStore.setOriginInput).toHaveBeenCalledWith({
      latitude: 50.0,
      longitude: 14.0,
    });
  });

  it('zobrazí loading stav při plánování', () => {
    (usePlanRoute as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: true,
      isError: false,
    });
    const { getByTestId } = render(<RouteScreen />);
    const btn = getByTestId('route-plan-btn');
    expect(btn.props.accessibilityState?.disabled).toBe(true);
  });

  it('zobrazí chybový stav pokud plánování selže', () => {
    (usePlanRoute as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: false,
      isError: true,
      error: new Error('Network error'),
    });
    const { getByText } = render(<RouteScreen />);
    expect(getByText('route_error')).toBeTruthy();
  });
});

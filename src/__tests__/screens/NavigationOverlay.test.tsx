import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { NavigationOverlay } from '@/screens/map/components/NavigationOverlay';
import { NavigationState } from '@/domain/types';
import { useRouteStore } from '@/store/route.store';

jest.mock('@/store/route.store', () => ({
  useRouteStore: jest.fn(),
  selectCurrentStep: jest.fn(),
}));

jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const mockNavigationActive: NavigationState = {
  isActive: true,
  route: null,
  currentStepIndex: 0,
  remainingDistanceM: 15_000,
  remainingDurationS: 5400,  // 1.5 hodiny
  estimatedArrivalAt: new Date(Date.now() + 5400 * 1000).toISOString(),
  currentPosition: { latitude: 50.0, longitude: 14.0 },
  isOffRoute: false,
  offRouteDistanceM: 0,
};

const mockStep = {
  id: 'step-1',
  maneuver: 'turn_right' as const,
  instructionKey: 'nav_turn_right',
  coordinate: { latitude: 50.1, longitude: 14.1 },
  distanceM: 500,
  durationS: 180,
  waterwayName: 'Vltava',
};

describe('NavigationOverlay', () => {
  beforeEach(() => {
    (useRouteStore as unknown as jest.Mock).mockReturnValue(mockStep);
  });

  it('nezobrazí se pokud navigace není aktivní', () => {
    const { queryByTestId } = render(
      <NavigationOverlay
        navigation={{ ...mockNavigationActive, isActive: false }}
        onStop={() => {}}
      />,
    );
    expect(queryByTestId('nav-stop-btn')).toBeNull();
  });

  it('zobrazí stop tlačítko při aktivní navigaci', () => {
    const { getByTestId } = render(
      <NavigationOverlay navigation={mockNavigationActive} onStop={() => {}} />,
    );
    expect(getByTestId('nav-stop-btn')).toBeTruthy();
  });

  it('volá onStop při stisku stop tlačítka', () => {
    const onStop = jest.fn();
    const { getByTestId } = render(
      <NavigationOverlay navigation={mockNavigationActive} onStop={onStop} />,
    );
    fireEvent.press(getByTestId('nav-stop-btn'));
    expect(onStop).toHaveBeenCalled();
  });

  it('zobrazí banner vybočení z trasy', () => {
    const { getByText } = render(
      <NavigationOverlay
        navigation={{ ...mockNavigationActive, isOffRoute: true, offRouteDistanceM: 250 }}
        onStop={() => {}}
      />,
    );
    expect(getByText(/Vybočení z trasy/)).toBeTruthy();
  });

  it('zobrazí zbývající vzdálenost a čas', () => {
    const { getByText } = render(
      <NavigationOverlay navigation={mockNavigationActive} onStop={() => {}} />,
    );
    // 15 km vzdálenost
    expect(getByText('15.0 km')).toBeTruthy();
  });
});

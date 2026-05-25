import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SettingsScreen } from '@/screens/settings/SettingsScreen';
import { useSettingsStore } from '@/store/settings.store';
import { useMapStore } from '@/store/map.store';
import { useVesselStore } from '@/store/vessel.store';

jest.mock('@/store/settings.store');
jest.mock('@/store/map.store');
jest.mock('@/store/vessel.store');
jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Alert.alert = jest.fn();
  return RN;
});

const mockSetLocale = jest.fn();
const mockSetMapStyle = jest.fn();
const mockClearCache = jest.fn();

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useSettingsStore as unknown as jest.Mock).mockReturnValue({
      locale: 'cs',
      mapStyle: 'navigation',
      setLocale: mockSetLocale,
      setMapStyle: mockSetMapStyle,
      clearCache: mockClearCache,
    });

    (useMapStore as unknown as jest.Mock).mockReturnValue({
      mapStyle: 'navigation',
      setMapStyle: jest.fn(),
    });

    (useVesselStore as unknown as jest.Mock).mockReturnValue({
      vessel: { name: '', heightM: 0, widthM: 0, draftM: 0, lengthM: 0, speedKmh: 0 },
      setVessel: jest.fn(),
      isConfigured: false,
    });
  });

  it('renderuje settings obrazovku', () => {
    const { getByTestId } = render(<SettingsScreen />);
    expect(getByTestId('settings-screen')).toBeTruthy();
  });

  it('přepínač jazyka – přepne na angličtinu', () => {
    const { getByTestId } = render(<SettingsScreen />);
    fireEvent.press(getByTestId('lang-en'));
    expect(mockSetLocale).toHaveBeenCalledWith('en');
  });

  it('přepínač jazyka – čeština je vybraná výchozí', () => {
    const { getByTestId } = render(<SettingsScreen />);
    const csBtn = getByTestId('lang-cs');
    expect(csBtn.props.accessibilityState?.selected).toBe(true);
  });

  it('přepínač stylu mapy – satellite', () => {
    const { getByTestId } = render(<SettingsScreen />);
    fireEvent.press(getByTestId('mapstyle-satellite'));
    expect(mockSetMapStyle).toHaveBeenCalledWith('satellite');
  });

  it('zobrazí tlačítko vymazání cache', () => {
    const { getByTestId } = render(<SettingsScreen />);
    expect(getByTestId('settings-clear-cache-btn')).toBeTruthy();
  });

  it('klik na vymazat cache zobrazí potvrzovací dialog', () => {
    const { Alert } = require('react-native');
    const { getByTestId } = render(<SettingsScreen />);
    fireEvent.press(getByTestId('settings-clear-cache-btn'));
    expect(Alert.alert).toHaveBeenCalled();
  });
});

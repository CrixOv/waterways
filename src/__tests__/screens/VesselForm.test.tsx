import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { VesselForm } from '@/screens/settings/components/VesselForm';
import { useVesselStore } from '@/store/vessel.store';

jest.mock('@/store/vessel.store');
jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Alert.alert = jest.fn();
  return RN;
});

const mockSetVessel = jest.fn();

describe('VesselForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useVesselStore as unknown as jest.Mock).mockReturnValue({
      vessel: {
        name: 'Moje loď',
        heightM: 3.5,
        widthM: 4.2,
        draftM: 1.1,
        lengthM: 12.0,
        speedKmh: 10,
      },
      setVessel: mockSetVessel,
      isConfigured: true,
    });
  });

  it('renderuje formulář s předvyplněnými hodnotami', () => {
    const { getByTestId } = render(<VesselForm />);
    const nameInput = getByTestId('vessel-name-input');
    expect(nameInput.props.value).toBe('Moje loď');
  });

  it('zobrazí všechna vstupní pole', () => {
    const { getByTestId } = render(<VesselForm />);
    expect(getByTestId('vessel-name-input')).toBeTruthy();
    expect(getByTestId('vessel-height-input')).toBeTruthy();
    expect(getByTestId('vessel-width-input')).toBeTruthy();
    expect(getByTestId('vessel-draft-input')).toBeTruthy();
    expect(getByTestId('vessel-length-input')).toBeTruthy();
    expect(getByTestId('vessel-speed-input')).toBeTruthy();
  });

  it('tlačítko uložit je přítomno', () => {
    const { getByTestId } = render(<VesselForm />);
    expect(getByTestId('vessel-save-btn')).toBeTruthy();
  });

  it('uloží parametry při odeslání formuláře', async () => {
    const { getByTestId } = render(<VesselForm />);

    fireEvent.changeText(getByTestId('vessel-name-input'), 'Nová loď');
    fireEvent.press(getByTestId('vessel-save-btn'));

    await waitFor(() => {
      expect(mockSetVessel).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Nová loď' }),
      );
    });
  });
});

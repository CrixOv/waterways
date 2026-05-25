import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { BridgeDetailCard } from '@/components/common/BridgeDetailCard';
import { Bridge } from '@/domain/types';
import { useVesselStore } from '@/store/vessel.store';

jest.mock('@/store/vessel.store');
jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const mockBridge: Bridge = {
  id: 'bridge-test',
  name: 'Testovací most',
  coordinate: { latitude: 50.0, longitude: 14.0 },
  clearanceHeightM: 4.5,
  clearanceWidthM: 12.0,
  type: 'fixed',
  maxWeightT: null,
  closed: false,
  note: null,
  tags: {},
};

describe('BridgeDetailCard', () => {
  beforeEach(() => {
    (useVesselStore as unknown as jest.Mock).mockReturnValue({
      vessel: {
        name: 'Test Boat',
        heightM: 3.0,
        widthM: 4.0,
        draftM: 1.2,
        lengthM: 12,
        speedKmh: 10,
      },
      isConfigured: true,
    });
  });

  it('zobrazí název mostu', () => {
    const { getByText } = render(<BridgeDetailCard bridge={mockBridge} />);
    expect(getByText('Testovací most')).toBeTruthy();
  });

  it('zobrazí průjezdnou výšku', () => {
    const { getByText } = render(<BridgeDetailCard bridge={mockBridge} />);
    expect(getByText('4.5 m')).toBeTruthy();
  });

  it('volá onClose při zavření', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <BridgeDetailCard bridge={mockBridge} onClose={onClose} />,
    );
    fireEvent.press(getByTestId('bridge-card-close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('zobrazí badge stavu průjezdu při nakonfigurované lodi', () => {
    const { getByText } = render(<BridgeDetailCard bridge={mockBridge} />);
    // Most 4.5m, loď 3.0+0.3=3.3m → OK
    expect(getByText('bridge_clearance_ok')).toBeTruthy();
  });

  it('nezobrazí clearance badge pokud loď není nastavena', () => {
    (useVesselStore as unknown as jest.Mock).mockReturnValue({
      vessel: { heightM: 0, widthM: 0, draftM: 0, lengthM: 0, speedKmh: 0, name: '' },
      isConfigured: false,
    });
    const { queryByText } = render(<BridgeDetailCard bridge={mockBridge} />);
    expect(queryByText('bridge_clearance_ok')).toBeNull();
  });

  it('zobrazí banner uzavřeného mostu', () => {
    const closedBridge = { ...mockBridge, closed: true };
    const { getByText } = render(<BridgeDetailCard bridge={closedBridge} />);
    expect(getByText('Most je dočasně uzavřen')).toBeTruthy();
  });
});

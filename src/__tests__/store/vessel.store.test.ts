import { act } from 'react';
import { useVesselStore } from '@/store/vessel.store';
import { Vessel } from '@/domain/types';
import { DEFAULT_VESSEL } from '@/constants';

// Mock react-native-mmkv
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn().mockReturnValue(null),
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

// Mock zustand/middleware persist – v testech nechceme skutečnou persistenci
jest.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
  createJSONStorage: jest.fn(),
}));

const mockVessel: Vessel = {
  name: 'Naše loďka',
  heightM: 3.5,
  widthM: 4.2,
  draftM: 1.1,
  lengthM: 12.0,
  speedKmh: 12,
};

describe('useVesselStore', () => {
  beforeEach(() => {
    // Reset store před každým testem
    useVesselStore.setState({
      vessel: DEFAULT_VESSEL,
      isConfigured: false,
    });
  });

  it('výchozí stav je nenakonfigurovaná loď', () => {
    const { vessel, isConfigured } = useVesselStore.getState();
    expect(vessel).toEqual(DEFAULT_VESSEL);
    expect(isConfigured).toBe(false);
  });

  it('setVessel uloží loď a nastaví isConfigured na true', () => {
    act(() => {
      useVesselStore.getState().setVessel(mockVessel);
    });
    const { vessel, isConfigured } = useVesselStore.getState();
    expect(vessel).toEqual(mockVessel);
    expect(isConfigured).toBe(true);
  });

  it('updateVessel aktualizuje pouze zadaná pole', () => {
    act(() => {
      useVesselStore.getState().setVessel(mockVessel);
      useVesselStore.getState().updateVessel({ speedKmh: 15 });
    });
    const { vessel } = useVesselStore.getState();
    expect(vessel.speedKmh).toBe(15);
    expect(vessel.heightM).toBe(mockVessel.heightM); // ostatní beze změny
  });

  it('resetVessel vrátí výchozí hodnoty', () => {
    act(() => {
      useVesselStore.getState().setVessel(mockVessel);
      useVesselStore.getState().resetVessel();
    });
    const { vessel, isConfigured } = useVesselStore.getState();
    expect(vessel).toEqual(DEFAULT_VESSEL);
    expect(isConfigured).toBe(false);
  });

  it('loď s nulovými rozměry není configured', () => {
    act(() => {
      useVesselStore.getState().setVessel({
        ...mockVessel,
        heightM: 0,
      });
    });
    expect(useVesselStore.getState().isConfigured).toBe(false);
  });
});

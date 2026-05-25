import { act } from 'react';
import { useMapStore } from '@/store/map.store';

jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn().mockReturnValue(null),
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

jest.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
  createJSONStorage: jest.fn(),
}));

describe('useMapStore', () => {
  beforeEach(() => {
    useMapStore.setState({
      mapStyle: 'navigation',
      layerVisibility: {
        waterways: true,
        depths: true,
        bridges: true,
        locks: true,
      },
      selectedPoi: null,
      isFollowingUser: false,
    } as Parameters<typeof useMapStore.setState>[0]);
  });

  it('výchozí stav má všechny vrstvy zapnuté', () => {
    const { layerVisibility } = useMapStore.getState();
    expect(layerVisibility.waterways).toBe(true);
    expect(layerVisibility.bridges).toBe(true);
    expect(layerVisibility.locks).toBe(true);
    expect(layerVisibility.depths).toBe(true);
  });

  it('toggleLayer přepne viditelnost vrstvy', () => {
    act(() => {
      useMapStore.getState().toggleLayer('bridges');
    });
    expect(useMapStore.getState().layerVisibility.bridges).toBe(false);

    act(() => {
      useMapStore.getState().toggleLayer('bridges');
    });
    expect(useMapStore.getState().layerVisibility.bridges).toBe(true);
  });

  it('setLayerVisibility nastaví konkrétní vrstvu', () => {
    act(() => {
      useMapStore.getState().setLayerVisibility('depths', false);
    });
    expect(useMapStore.getState().layerVisibility.depths).toBe(false);
    expect(useMapStore.getState().layerVisibility.waterways).toBe(true); // ostatní beze změny
  });

  it('setSelectedPoi uloží vybraný POI', () => {
    act(() => {
      useMapStore.getState().setSelectedPoi({ type: 'bridge', id: 'bridge-123' });
    });
    expect(useMapStore.getState().selectedPoi).toEqual({ type: 'bridge', id: 'bridge-123' });
  });

  it('clearSelectedPoi vymaže vybraný POI', () => {
    act(() => {
      useMapStore.getState().setSelectedPoi({ type: 'lock', id: 'lock-456' });
      useMapStore.getState().clearSelectedPoi();
    });
    expect(useMapStore.getState().selectedPoi).toBeNull();
  });

  it('setMapStyle změní styl mapy', () => {
    act(() => {
      useMapStore.getState().setMapStyle('satellite');
    });
    expect(useMapStore.getState().mapStyle).toBe('satellite');
  });

  it('setFollowingUser aktualizuje sledování polohy', () => {
    act(() => {
      useMapStore.getState().setFollowingUser(true);
    });
    expect(useMapStore.getState().isFollowingUser).toBe(true);
  });
});

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import { MapViewport, MapStyle, LayerVisibility, SelectedPoi, BoundingBox } from '@/domain/types';
import { DEFAULT_MAP_CENTER, STORAGE_KEYS } from '@/constants';

const mmkv = new MMKV({ id: 'map-storage' });
const mmkvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => mmkv.delete(key),
};

interface MapState {
  viewport: MapViewport;
  mapStyle: MapStyle;
  layerVisibility: LayerVisibility;
  selectedPoi: SelectedPoi;
  /** Aktuální bbox pro načítání dat – aktualizuje se při pohybu mapy */
  dataBbox: BoundingBox | null;
  /** Zda mapa sleduje GPS polohu uživatele */
  isFollowingUser: boolean;

  // Akce
  setViewport: (viewport: MapViewport) => void;
  setMapStyle: (style: MapStyle) => void;
  setLayerVisibility: (layer: keyof LayerVisibility, visible: boolean) => void;
  toggleLayer: (layer: keyof LayerVisibility) => void;
  setSelectedPoi: (poi: SelectedPoi) => void;
  clearSelectedPoi: () => void;
  setDataBbox: (bbox: BoundingBox) => void;
  setFollowingUser: (following: boolean) => void;
}

const DEFAULT_LAYER_VISIBILITY: LayerVisibility = {
  waterways: true,
  depths: true,
  bridges: true,
  locks: true,
};

export const useMapStore = create<MapState>()(
  persist(
    (set) => ({
      viewport: {
        center: {
          latitude: DEFAULT_MAP_CENTER.latitude,
          longitude: DEFAULT_MAP_CENTER.longitude,
        },
        zoomLevel: DEFAULT_MAP_CENTER.zoomLevel,
      },
      mapStyle: 'navigation',
      layerVisibility: DEFAULT_LAYER_VISIBILITY,
      selectedPoi: null,
      dataBbox: null,
      isFollowingUser: false,

      setViewport: (viewport) => set({ viewport }),

      setMapStyle: (mapStyle) => set({ mapStyle }),

      setLayerVisibility: (layer, visible) =>
        set((state) => ({
          layerVisibility: { ...state.layerVisibility, [layer]: visible },
        })),

      toggleLayer: (layer) =>
        set((state) => ({
          layerVisibility: {
            ...state.layerVisibility,
            [layer]: !state.layerVisibility[layer],
          },
        })),

      setSelectedPoi: (selectedPoi) => set({ selectedPoi }),
      clearSelectedPoi: () => set({ selectedPoi: null }),

      setDataBbox: (dataBbox) => set({ dataBbox }),

      setFollowingUser: (isFollowingUser) => set({ isFollowingUser }),
    }),
    {
      name: STORAGE_KEYS.mapStyle,
      storage: createJSONStorage(() => mmkvStorage),
      // Persistujeme pouze styl mapy a viditelnost vrstev – viewport ne
      partialize: (state) => ({
        mapStyle: state.mapStyle,
        layerVisibility: state.layerVisibility,
      }),
    },
  ),
);

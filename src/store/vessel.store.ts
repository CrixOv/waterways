import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import { Vessel } from '@/domain/types';
import { DEFAULT_VESSEL, STORAGE_KEYS } from '@/constants';
import { isVesselConfigured } from '@/domain/utils';

// MMKV instance pro vessel store
const mmkv = new MMKV({ id: 'vessel-storage' });

const mmkvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => mmkv.delete(key),
};

interface VesselState {
  vessel: Vessel;
  isConfigured: boolean;

  // Akce
  setVessel: (vessel: Vessel) => void;
  updateVessel: (partial: Partial<Vessel>) => void;
  resetVessel: () => void;
}

export const useVesselStore = create<VesselState>()(
  persist(
    (set, get) => ({
      vessel: DEFAULT_VESSEL,
      isConfigured: false,

      setVessel: (vessel) =>
        set({ vessel, isConfigured: isVesselConfigured(vessel) }),

      updateVessel: (partial) => {
        const updated = { ...get().vessel, ...partial };
        set({ vessel: updated, isConfigured: isVesselConfigured(updated) });
      },

      resetVessel: () =>
        set({ vessel: DEFAULT_VESSEL, isConfigured: false }),
    }),
    {
      name: STORAGE_KEYS.vessel,
      storage: createJSONStorage(() => mmkvStorage),
      // Po hydrataci přepočítáme isConfigured
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isConfigured = isVesselConfigured(state.vessel);
        }
      },
    },
  ),
);

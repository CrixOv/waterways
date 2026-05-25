import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import { MapStyle } from '@/domain/types';
import { STORAGE_KEYS } from '@/constants';
import { i18n } from '@/i18n';

const mmkv = new MMKV({ id: 'settings-storage' });
const mmkvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => mmkv.delete(key),
};

export type AppLocale = 'cs' | 'en';
export type UnitSystem = 'metric';  // rozšiřitelné v budoucnu

interface SettingsState {
  locale: AppLocale;
  unitSystem: UnitSystem;
  mapStyle: MapStyle;

  // Akce
  setLocale: (locale: AppLocale) => void;
  setMapStyle: (style: MapStyle) => void;
  clearCache: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      locale: 'cs',
      unitSystem: 'metric',
      mapStyle: 'navigation',

      setLocale: (locale) => {
        i18n.locale = locale;
        set({ locale });
      },

      setMapStyle: (mapStyle) => set({ mapStyle }),

      clearCache: () => {
        // Vymazání MMKV cache pro data (ne nastavení)
        const dataStorage = new MMKV({ id: 'query-cache' });
        dataStorage.clearAll();
      },
    }),
    {
      name: STORAGE_KEYS.language,
      storage: createJSONStorage(() => mmkvStorage),
      onRehydrateStorage: () => (state) => {
        // Při startu aplikace nastavíme locale z uloženého nastavení
        if (state?.locale) {
          i18n.locale = state.locale;
        }
      },
    },
  ),
);

import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';
import { cs } from './cs';
import { en } from './en';

const i18n = new I18n({
  cs,
  en,
});

// Nastav locale dle systémového nastavení, fallback na češtinu
const systemLocale = getLocales()[0]?.languageCode ?? 'cs';
i18n.locale = ['cs', 'en'].includes(systemLocale) ? systemLocale : 'cs';
i18n.enableFallback = true;
i18n.defaultLocale = 'cs';

export { i18n };
export type TranslationKeys = keyof typeof cs;

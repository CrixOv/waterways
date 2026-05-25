import { i18n } from './index';

/**
 * Hook pro přístup k překladům.
 * Použití: const { t } = useTranslation();
 */
export function useTranslation() {
  const t = (key: string, options?: Record<string, string | number>): string => {
    return i18n.t(key, options);
  };

  return { t, locale: i18n.locale };
}

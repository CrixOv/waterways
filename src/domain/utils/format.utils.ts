import { i18n } from '@/i18n';

/**
 * Formátuje vzdálenost v metrech na čitelný řetězec.
 * < 1000 m → "850 m"
 * >= 1000 m → "12,3 km"
 */
export function formatDistance(distanceM: number): string {
  if (distanceM < 1000) {
    return i18n.t('distance_m', { value: Math.round(distanceM) });
  }
  const km = distanceM / 1000;
  return i18n.t('distance_km', { value: km.toFixed(1) });
}

/**
 * Formátuje čas v sekundách na čitelný řetězec.
 * < 60 min → "45 min"
 * >= 60 min → "2 h 15 min"
 */
export function formatDuration(durationS: number): string {
  const totalMinutes = Math.round(durationS / 60);
  if (totalMinutes < 60) {
    return i18n.t('time_minutes', { minutes: totalMinutes });
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return i18n.t('time_hours_minutes', { hours, minutes });
}

/**
 * Vypočítá odhadovaný čas příjezdu (ETA) jako ISO string.
 */
export function calculateEta(remainingDurationS: number): string {
  const eta = new Date(Date.now() + remainingDurationS * 1000);
  return eta.toISOString();
}

/**
 * Formátuje ETA jako čas HH:MM.
 */
export function formatEta(isoString: string): string {
  const date = new Date(isoString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Formátuje hodnotu v metrech na řetězec s jednotkou.
 */
export function formatMeters(valueM: number | null, decimals = 1): string {
  if (valueM === null) return i18n.t('not_available');
  return `${valueM.toFixed(decimals)} m`;
}

/**
 * Formátuje rychlost km/h.
 */
export function formatSpeed(speedKmh: number): string {
  return `${speedKmh.toFixed(1)} km/h`;
}

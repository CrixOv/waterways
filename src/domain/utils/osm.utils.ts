import { LockOperatingHours, LockOperatingDay } from '@/domain/types';

/**
 * Parsuje číselnou hodnotu z OSM tagu (např. "3.5" nebo "3.5 m").
 * Vrací null pokud hodnota není parsovatelná.
 */
export function parseOsmNumber(value: string | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

/**
 * Parsuje telefonní číslo z OSM tagu.
 */
export function parseOsmPhone(value: string | undefined): string | null {
  if (!value) return null;
  return value.trim() || null;
}

/**
 * Parsuje typ mostu z OSM tagů.
 */
export function parseBridgeType(tags: Record<string, string>): import('@/domain/types').BridgeType {
  if (tags['bridge:movable'] === 'swing') return 'swing';
  if (tags['bridge:movable'] === 'lift') return 'lift';
  if (tags['bridge:movable'] === 'bascule') return 'bascule';
  if (tags['bridge:movable'] && tags['bridge:movable'] !== 'no') return 'movable';
  if (tags['bridge'] === 'yes' || tags['bridge'] === 'viaduct') return 'fixed';
  return 'unknown';
}

/**
 * Jednoduchý parser OSM opening_hours formátu.
 * Podporuje základní formáty: "Mo-Fr 06:00-22:00; Sa-Su 08:00-20:00"
 * Pro plnou podporu by bylo potřeba použít knihovnu opening_hours.js
 */
export function parseOpeningHours(raw: string | undefined): LockOperatingHours | null {
  if (!raw) return null;

  const DAY_ABBREVS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const days: LockOperatingDay[] = DAY_ABBREVS.map((day) => ({
    day,
    opens: null,
    closes: null,
    closed: false,
  }));

  try {
    const rules = raw.split(';').map((r) => r.trim());
    for (const rule of rules) {
      if (!rule) continue;

      // "24/7"
      if (rule === '24/7') {
        days.forEach((d) => {
          d.opens = '00:00';
          d.closes = '24:00';
          d.closed = false;
        });
        continue;
      }

      // "Mo-Fr 06:00-22:00" nebo "Sa,Su 08:00-20:00" nebo "Mo off"
      const match = rule.match(/^([A-Za-z,\-]+)\s+(.+)$/);
      if (!match) continue;

      const [, daysPart, timePart] = match;
      const affectedDayIndices = parseDayRange(daysPart, DAY_ABBREVS);
      const timeMatch = timePart.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/);

      for (const idx of affectedDayIndices) {
        if (timePart.toLowerCase() === 'off' || timePart.toLowerCase() === 'closed') {
          days[idx].closed = true;
          days[idx].opens = null;
          days[idx].closes = null;
        } else if (timeMatch) {
          days[idx].opens = timeMatch[1];
          days[idx].closes = timeMatch[2];
          days[idx].closed = false;
        }
      }
    }

    // Zjistí, zda je komora aktuálně otevřena
    const isOpenNow = checkIsOpenNow(days);

    return { days, raw, isOpenNow };
  } catch {
    return { days, raw, isOpenNow: null };
  }
}

function parseDayRange(daysPart: string, allDays: string[]): number[] {
  const indices: number[] = [];
  const segments = daysPart.split(',');

  for (const segment of segments) {
    if (segment.includes('-')) {
      const [startDay, endDay] = segment.split('-');
      const startIdx = allDays.indexOf(startDay.trim());
      const endIdx = allDays.indexOf(endDay.trim());
      if (startIdx !== -1 && endIdx !== -1) {
        for (let i = startIdx; i <= endIdx; i++) indices.push(i);
      }
    } else {
      const idx = allDays.indexOf(segment.trim());
      if (idx !== -1) indices.push(idx);
    }
  }

  return indices;
}

function checkIsOpenNow(days: LockOperatingDay[]): boolean | null {
  const now = new Date();
  // 0 = neděle, 1 = pondělí, ... → převedeme na Mo=0, Tu=1, ...
  const jsDay = now.getDay();
  const dayIndex = jsDay === 0 ? 6 : jsDay - 1;

  const today = days[dayIndex];
  if (!today || today.closed) return false;
  if (!today.opens || !today.closes) return null;

  const [openH, openM] = today.opens.split(':').map(Number);
  const [closeH, closeM] = today.closes.split(':').map(Number);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
}

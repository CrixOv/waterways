import { formatDistance, formatDuration, formatMeters } from '@/domain/utils/format.utils';

jest.mock('@/i18n', () => ({
  i18n: {
    t: (key: string, params?: Record<string, unknown>) => {
      const templates: Record<string, string> = {
        distance_m: `${params?.value} m`,
        distance_km: `${params?.value} km`,
        time_minutes: `${params?.minutes} min`,
        time_hours_minutes: `${params?.hours} h ${params?.minutes} min`,
        not_available: 'N/A',
      };
      return templates[key] ?? key;
    },
  },
}));

describe('formatDistance', () => {
  it('zobrazí metry pro vzdálenosti < 1 km', () => {
    expect(formatDistance(850)).toBe('850 m');
  });

  it('zobrazí kilometry pro vzdálenosti >= 1 km', () => {
    expect(formatDistance(12_300)).toBe('12.3 km');
  });

  it('zaokrouhlí metry na celé číslo', () => {
    expect(formatDistance(123.7)).toBe('124 m');
  });
});

describe('formatDuration', () => {
  it('zobrazí minuty pro časy < 1 hodinu', () => {
    expect(formatDuration(45 * 60)).toBe('45 min');
  });

  it('zobrazí hodiny a minuty pro časy >= 1 hodinu', () => {
    expect(formatDuration(135 * 60)).toBe('2 h 15 min');
  });

  it('zobrazí 1 h 0 min pro přesně 60 minut', () => {
    // 59 min 30 sec → zaokrouhlí na 60 min = 1 h 0 min
    expect(formatDuration(59 * 60 + 30)).toBe('1 h 0 min');
  });
});

describe('formatMeters', () => {
  it('zobrazí hodnotu s jednotkou m', () => {
    expect(formatMeters(3.5)).toBe('3.5 m');
  });

  it('vrátí N/A pro null', () => {
    expect(formatMeters(null)).toBe('N/A');
  });

  it('respektuje počet desetinných míst', () => {
    expect(formatMeters(3.456, 2)).toBe('3.46 m');
  });
});

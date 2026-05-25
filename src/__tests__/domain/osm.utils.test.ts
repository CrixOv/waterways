import {
  parseOsmNumber,
  parseOpeningHours,
  parseBridgeType,
} from '@/domain/utils/osm.utils';

describe('parseOsmNumber', () => {
  it('parsuje číslo bez jednotky', () => {
    expect(parseOsmNumber('3.5')).toBeCloseTo(3.5);
  });

  it('parsuje číslo s jednotkou m', () => {
    expect(parseOsmNumber('3.5 m')).toBeCloseTo(3.5);
  });

  it('parsuje číslo s čárkou jako desetinným oddělovačem', () => {
    expect(parseOsmNumber('3,5')).toBeCloseTo(3.5);
  });

  it('vrátí null pro undefined', () => {
    expect(parseOsmNumber(undefined)).toBeNull();
  });

  it('vrátí null pro nečíselný řetězec', () => {
    expect(parseOsmNumber('unknown')).toBeNull();
  });

  it('vrátí null pro prázdný řetězec', () => {
    expect(parseOsmNumber('')).toBeNull();
  });
});

describe('parseBridgeType', () => {
  it('rozpozná pevný most', () => {
    expect(parseBridgeType({ bridge: 'yes' })).toBe('fixed');
  });

  it('rozpozná otočný most', () => {
    expect(parseBridgeType({ 'bridge:movable': 'swing' })).toBe('swing');
  });

  it('rozpozná zdvihací most', () => {
    expect(parseBridgeType({ 'bridge:movable': 'lift' })).toBe('lift');
  });

  it('vrátí unknown pro neznámý typ', () => {
    expect(parseBridgeType({})).toBe('unknown');
  });
});

describe('parseOpeningHours', () => {
  it('vrátí null pro undefined', () => {
    expect(parseOpeningHours(undefined)).toBeNull();
  });

  it('parsuje 24/7', () => {
    const result = parseOpeningHours('24/7');
    expect(result).not.toBeNull();
    expect(result!.days[0].opens).toBe('00:00');
    expect(result!.days[0].closes).toBe('24:00');
    expect(result!.days[0].closed).toBe(false);
  });

  it('parsuje rozsah dní s časem', () => {
    const result = parseOpeningHours('Mo-Fr 06:00-22:00');
    expect(result).not.toBeNull();
    // Pondělí (index 0) – otevřeno
    expect(result!.days[0].opens).toBe('06:00');
    expect(result!.days[0].closes).toBe('22:00');
    // Sobota (index 5) – nezměněno (closed: false, bez časů)
    expect(result!.days[5].opens).toBeNull();
  });

  it('uchovává raw řetězec', () => {
    const raw = 'Mo-Fr 08:00-18:00';
    const result = parseOpeningHours(raw);
    expect(result!.raw).toBe(raw);
  });
});

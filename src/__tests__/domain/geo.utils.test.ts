import {
  distanceBetween,
  bearingBetween,
  createBoundingBox,
  isWithinBoundingBox,
  distanceFromRoute,
} from '@/domain/utils/geo.utils';
import { Coordinate } from '@/domain/types';

// Praha a Brno – skutečná vzdálenost vzdušnou čarou ~184 km
const PRAGUE: Coordinate = { latitude: 50.0755, longitude: 14.4378 };
const BRNO: Coordinate = { latitude: 49.1951, longitude: 16.6068 };

describe('distanceBetween', () => {
  it('vzdálenost Praha–Brno je přibližně 184 km', () => {
    const dist = distanceBetween(PRAGUE, BRNO);
    expect(dist).toBeGreaterThan(180_000);
    expect(dist).toBeLessThan(190_000);
  });

  it('vzdálenost bodu od sebe sama je 0', () => {
    expect(distanceBetween(PRAGUE, PRAGUE)).toBeCloseTo(0);
  });

  it('vzdálenost je symetrická', () => {
    const d1 = distanceBetween(PRAGUE, BRNO);
    const d2 = distanceBetween(BRNO, PRAGUE);
    expect(d1).toBeCloseTo(d2, 0);
  });
});

describe('bearingBetween', () => {
  it('azimut z Prahy do Brna je přibližně jihovýchod (~115–135°)', () => {
    const bearing = bearingBetween(PRAGUE, BRNO);
    expect(bearing).toBeGreaterThan(110);
    expect(bearing).toBeLessThan(145);
  });

  it('azimut na sever je přibližně 0°', () => {
    const south: Coordinate = { latitude: 49.0, longitude: 14.0 };
    const north: Coordinate = { latitude: 51.0, longitude: 14.0 };
    const bearing = bearingBetween(south, north);
    expect(bearing).toBeCloseTo(0, 0);
  });
});

describe('createBoundingBox', () => {
  it('vytvoří bounding box správné velikosti', () => {
    const bbox = createBoundingBox(PRAGUE, 10_000);
    expect(bbox.minLat).toBeLessThan(PRAGUE.latitude);
    expect(bbox.maxLat).toBeGreaterThan(PRAGUE.latitude);
    expect(bbox.minLon).toBeLessThan(PRAGUE.longitude);
    expect(bbox.maxLon).toBeGreaterThan(PRAGUE.longitude);
  });

  it('střed je uvnitř bounding boxu', () => {
    const bbox = createBoundingBox(PRAGUE, 50_000);
    expect(isWithinBoundingBox(PRAGUE, bbox)).toBe(true);
  });
});

describe('isWithinBoundingBox', () => {
  const bbox = { minLat: 49.0, maxLat: 51.0, minLon: 13.0, maxLon: 16.0 };

  it('bod uvnitř boxu vrátí true', () => {
    expect(isWithinBoundingBox(PRAGUE, bbox)).toBe(true);
  });

  it('bod mimo box vrátí false', () => {
    const paris: Coordinate = { latitude: 48.8566, longitude: 2.3522 };
    expect(isWithinBoundingBox(paris, bbox)).toBe(false);
  });
});

describe('distanceFromRoute', () => {
  const route: Coordinate[] = [
    { latitude: 50.0, longitude: 14.0 },
    { latitude: 50.1, longitude: 14.1 },
    { latitude: 50.2, longitude: 14.2 },
  ];

  it('bod přímo na trase má vzdálenost blízkou 0', () => {
    const dist = distanceFromRoute(route[1], route);
    expect(dist).toBeLessThan(10);
  });

  it('vzdálený bod má nenulovou vzdálenost', () => {
    const farPoint: Coordinate = { latitude: 51.0, longitude: 15.0 };
    const dist = distanceFromRoute(farPoint, route);
    expect(dist).toBeGreaterThan(100_000);
  });

  it('prázdná trasa vrátí Infinity', () => {
    expect(distanceFromRoute(PRAGUE, [])).toBe(Infinity);
  });
});

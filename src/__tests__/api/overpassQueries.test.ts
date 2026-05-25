import {
  buildWaterwaysQuery,
  buildBridgesQuery,
  buildLocksQuery,
  buildDepthSoundingsQuery,
} from '@/api/overpassQueries';
import { BoundingBox } from '@/domain/types';

const testBbox: BoundingBox = {
  minLat: 49.9,
  minLon: 14.2,
  maxLat: 50.2,
  maxLon: 14.6,
};

describe('buildWaterwaysQuery', () => {
  it('obsahuje bbox souřadnice', () => {
    const q = buildWaterwaysQuery(testBbox);
    expect(q).toContain('49.9');
    expect(q).toContain('14.2');
    expect(q).toContain('50.2');
    expect(q).toContain('14.6');
  });

  it('filtruje waterway tagy', () => {
    const q = buildWaterwaysQuery(testBbox);
    expect(q).toContain('waterway');
    expect(q).toContain('river');
    expect(q).toContain('canal');
  });

  it('výstup je [out:json]', () => {
    const q = buildWaterwaysQuery(testBbox);
    expect(q).toContain('[out:json]');
  });
});

describe('buildBridgesQuery', () => {
  it('obsahuje bridge tag', () => {
    const q = buildBridgesQuery(testBbox);
    expect(q).toContain('bridge');
  });

  it('obsahuje bbox', () => {
    const q = buildBridgesQuery(testBbox);
    expect(q).toContain('49.9');
  });
});

describe('buildLocksQuery', () => {
  it('hledá lock_gate a lock', () => {
    const q = buildLocksQuery(testBbox);
    expect(q).toContain('lock');
  });

  it('obsahuje bbox', () => {
    const q = buildLocksQuery(testBbox);
    expect(q).toContain('14.6');
  });
});

describe('buildDepthSoundingsQuery', () => {
  it('hledá seamark sounding', () => {
    const q = buildDepthSoundingsQuery(testBbox);
    expect(q).toContain('sounding');
  });
});

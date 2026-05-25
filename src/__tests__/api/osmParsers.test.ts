import { parseWaterways, parseBridges, parseLocks, parseDepthSoundings } from '@/api/osmParsers';
import { OverpassResponse } from '@/domain/schemas';

const mockWaterwayResponse: OverpassResponse = {
  elements: [
    {
      type: 'way',
      id: 1001,
      nodes: [1, 2, 3],
      geometry: [
        { lat: 50.0, lon: 14.0 },
        { lat: 50.1, lon: 14.1 },
        { lat: 50.2, lon: 14.2 },
      ],
      tags: {
        waterway: 'river',
        name: 'Vltava',
        width: '150',
        boat: 'yes',
      },
    },
    {
      type: 'way',
      id: 1002,
      nodes: [4, 5],
      geometry: [
        { lat: 49.0, lon: 13.0 },
        { lat: 49.1, lon: 13.1 },
      ],
      tags: {
        waterway: 'canal',
        name: 'Průplav',
      },
    },
  ],
};

const mockBridgeResponse: OverpassResponse = {
  elements: [
    {
      type: 'node',
      id: 2001,
      lat: 50.05,
      lon: 14.05,
      tags: {
        bridge: 'yes',
        name: 'Palacký most',
        'maxheight:physical': '5.2',
        'maxwidth': '20',
      },
    },
    {
      type: 'node',
      id: 2002,
      lat: 50.06,
      lon: 14.06,
      tags: {
        'man_made': 'bridge',
        name: 'Železniční most',
        'maxheight': '4.0',
      },
    },
  ],
};

const mockLockResponse: OverpassResponse = {
  elements: [
    {
      type: 'node',
      id: 3001,
      lat: 50.3,
      lon: 14.3,
      tags: {
        waterway: 'lock_gate',
        name: 'Komora Štvanice',
        'lock:width': '12',
        'lock:length': '85',
        'clearance:height': '5',
        phone: '+420 123 456 789',
        opening_hours: 'Mo-Fr 06:00-22:00',
        operator: 'Povodí Vltavy',
      },
    },
  ],
};

const mockDepthResponse: OverpassResponse = {
  elements: [
    {
      type: 'node',
      id: 4001,
      lat: 50.1,
      lon: 14.1,
      tags: {
        'seamark:type': 'sounding',
        'seamark:sounding:depth': '3.5',
        source: 'survey',
      },
    },
    {
      type: 'node',
      id: 4002,
      lat: 50.2,
      lon: 14.2,
      tags: {
        depth: '2.1',
      },
    },
  ],
};

describe('parseWaterways', () => {
  it('parsuje vodní cesty ze správného počtu elementů', () => {
    const result = parseWaterways(mockWaterwayResponse);
    expect(result).toHaveLength(2);
  });

  it('správně parsuje řeku s metadaty', () => {
    const result = parseWaterways(mockWaterwayResponse);
    const river = result.find((w) => w.name === 'Vltava');
    expect(river).toBeDefined();
    expect(river!.class).toBe('river');
    expect(river!.widthM).toBe(150);
    expect(river!.navigable).toBe(true);
  });

  it('správně parsuje kanál', () => {
    const result = parseWaterways(mockWaterwayResponse);
    const canal = result.find((w) => w.name === 'Průplav');
    expect(canal).toBeDefined();
    expect(canal!.class).toBe('canal');
    expect(canal!.navigable).toBe(true); // kanály jsou splavné
  });

  it('geometrie je GeoJSON LineString', () => {
    const result = parseWaterways(mockWaterwayResponse);
    expect(result[0].geometry.type).toBe('LineString');
    expect(result[0].geometry.coordinates).toHaveLength(3);
  });

  it('ID má prefix osm-way-', () => {
    const result = parseWaterways(mockWaterwayResponse);
    expect(result[0].id).toBe('osm-way-1001');
  });
});

describe('parseBridges', () => {
  it('parsuje mosty', () => {
    const result = parseBridges(mockBridgeResponse);
    expect(result).toHaveLength(2);
  });

  it('správně parsuje výšku mostu', () => {
    const result = parseBridges(mockBridgeResponse);
    const palacky = result.find((b) => b.name === 'Palacký most');
    expect(palacky).toBeDefined();
    expect(palacky!.clearanceHeightM).toBeCloseTo(5.2);
  });

  it('správně parsuje souřadnice uzlu', () => {
    const result = parseBridges(mockBridgeResponse);
    expect(result[0].coordinate.latitude).toBeCloseTo(50.05);
    expect(result[0].coordinate.longitude).toBeCloseTo(14.05);
  });

  it('most bez výšky má clearanceHeightM = null', () => {
    const result = parseBridges({
      elements: [{
        type: 'node',
        id: 9999,
        lat: 50.0,
        lon: 14.0,
        tags: { bridge: 'yes', name: 'Bez výšky' },
      }],
    });
    expect(result[0].clearanceHeightM).toBeNull();
  });
});

describe('parseLocks', () => {
  it('parsuje plavební komoru', () => {
    const result = parseLocks(mockLockResponse);
    expect(result).toHaveLength(1);
  });

  it('správně parsuje parametry komory', () => {
    const result = parseLocks(mockLockResponse);
    const lock = result[0];
    expect(lock.name).toBe('Komora Štvanice');
    expect(lock.chamberWidthM).toBe(12);
    expect(lock.chamberLengthM).toBe(85);
    expect(lock.clearanceHeightM).toBe(5);
    expect(lock.phone).toBe('+420 123 456 789');
    expect(lock.operator).toBe('Povodí Vltavy');
  });

  it('provozní hodiny jsou parsovány', () => {
    const result = parseLocks(mockLockResponse);
    expect(result[0].operatingHours).not.toBeNull();
    expect(result[0].operatingHours!.raw).toBe('Mo-Fr 06:00-22:00');
  });
});

describe('parseDepthSoundings', () => {
  it('parsuje hloubkové sondáže', () => {
    const result = parseDepthSoundings(mockDepthResponse);
    expect(result).toHaveLength(2);
  });

  it('správně parsuje hloubku ze seamark tagu', () => {
    const result = parseDepthSoundings(mockDepthResponse);
    const sounding = result.find((s) => s.id === 'osm-node-4001');
    expect(sounding!.depthM).toBeCloseTo(3.5);
    expect(sounding!.source).toBe('survey');
  });

  it('správně parsuje hloubku z depth tagu', () => {
    const result = parseDepthSoundings(mockDepthResponse);
    const sounding = result.find((s) => s.id === 'osm-node-4002');
    expect(sounding!.depthM).toBeCloseTo(2.1);
  });

  it('přeskočí uzly bez hloubky', () => {
    const response: OverpassResponse = {
      elements: [{
        type: 'node',
        id: 9999,
        lat: 50.0,
        lon: 14.0,
        tags: { 'seamark:type': 'sounding' }, // chybí depth hodnota
      }],
    };
    const result = parseDepthSoundings(response);
    expect(result).toHaveLength(0);
  });
});

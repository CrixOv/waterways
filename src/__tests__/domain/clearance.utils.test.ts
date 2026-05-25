import {
  checkBridgeClearance,
  checkLockClearance,
  checkDepthClearance,
  isVesselConfigured,
} from '@/domain/utils/clearance.utils';
import { Vessel, Bridge, Lock } from '@/domain/types';

const mockVessel: Vessel = {
  name: 'Test Boat',
  heightM: 3.0,
  widthM: 4.0,
  draftM: 1.2,
  lengthM: 12.0,
  speedKmh: 10,
};

const mockBridgeOk: Bridge = {
  id: 'bridge-1',
  name: 'Most A',
  coordinate: { latitude: 50.0, longitude: 14.0 },
  clearanceHeightM: 4.5,  // 3.0 + 0.3 = 3.3 potřeba → OK
  clearanceWidthM: 10.0,
  type: 'fixed',
  maxWeightT: null,
  closed: false,
  note: null,
  tags: {},
};

// 3.0 (výška) + 0.3 (rezerva) = 3.3 potřeba, ale dostupné pouze 3.1 → blocked
const mockBridgeLow: Bridge = {
  ...mockBridgeOk,
  id: 'bridge-2',
  clearanceHeightM: 3.1,
};

const mockBridgeUnknownHeight: Bridge = {
  ...mockBridgeOk,
  id: 'bridge-3',
  clearanceHeightM: null,
};

// 4.0 (šířka) + 0.5 (rezerva) = 4.5 potřeba, ale dostupné pouze 4.2 → blocked
const mockLockOk: Lock = {
  id: 'lock-1',
  name: 'Komora A',
  coordinate: { latitude: 50.1, longitude: 14.1 },
  clearanceHeightM: 5.0,
  chamberWidthM: 12.0,
  chamberLengthM: 85.0,
  operatingHours: null,
  phone: null,
  fee: null,
  liftM: 2.5,
  closed: false,
  note: null,
  operator: null,
  tags: {},
};

const mockLockNarrow: Lock = {
  ...mockLockOk,
  id: 'lock-2',
  chamberWidthM: 4.2, // 4.0 + 0.5 = 4.5 potřeba → blocked
};

describe('checkBridgeClearance', () => {
  it('vrátí ok pokud loď bezpečně projede', () => {
    const result = checkBridgeClearance(mockVessel, mockBridgeOk);
    expect(result.overall).toBe('ok');
    expect(result.height.status).toBe('ok');
    expect(result.width.status).toBe('ok');
  });

  it('vrátí blocked pokud je most příliš nízký', () => {
    // 3.0 + 0.3 = 3.3 potřeba, dostupné 3.1 → rozdíl -0.2 → blocked
    const result = checkBridgeClearance(mockVessel, mockBridgeLow);
    expect(result.overall).toBe('blocked');
    expect(result.height.status).toBe('blocked');
  });

  it('vrátí unknown pokud výška mostu není zadána', () => {
    const result = checkBridgeClearance(mockVessel, mockBridgeUnknownHeight);
    expect(result.height.status).toBe('unknown');
    expect(result.height.availableM).toBeNull();
  });

  it('správně vypočítá requiredM s bezpečnostní rezervou', () => {
    const result = checkBridgeClearance(mockVessel, mockBridgeOk);
    expect(result.height.requiredM).toBeCloseTo(3.3);
  });

  it('vrátí záporné marginM pokud most je nízký', () => {
    const result = checkBridgeClearance(mockVessel, mockBridgeLow);
    expect(result.height.marginM).toBeDefined();
    expect(result.height.marginM).toBeLessThan(0);
  });
});

describe('checkLockClearance', () => {
  it('vrátí ok pokud loď projede komorou', () => {
    const result = checkLockClearance(mockVessel, mockLockOk);
    expect(result.overall).toBe('ok');
  });

  it('vrátí blocked pokud je komora příliš úzká', () => {
    // 4.0 + 0.5 = 4.5 potřeba, dostupné 4.2 → blocked
    const result = checkLockClearance(mockVessel, mockLockNarrow);
    expect(result.overall).toBe('blocked');
    expect(result.width.status).toBe('blocked');
  });
});

describe('checkDepthClearance', () => {
  it('vrátí ok pokud hloubka je dostatečná', () => {
    const result = checkDepthClearance(mockVessel, 2.0); // 1.2 + 0.2 = 1.4 < 2.0 → ok
    expect(result.status).toBe('ok');
  });

  it('vrátí blocked pokud hloubka je nedostatečná', () => {
    const result = checkDepthClearance(mockVessel, 1.0); // 1.2 + 0.2 = 1.4 > 1.0 → blocked
    expect(result.status).toBe('blocked');
  });

  it('vrátí unknown pokud hloubka není zadána', () => {
    const result = checkDepthClearance(mockVessel, null);
    expect(result.status).toBe('unknown');
  });

  it('správně vypočítá requiredM pro ponor', () => {
    const result = checkDepthClearance(mockVessel, 2.0);
    expect(result.requiredM).toBeCloseTo(1.4);
  });
});

describe('isVesselConfigured', () => {
  it('vrátí true pro plně nakonfigurované plavidlo', () => {
    expect(isVesselConfigured(mockVessel)).toBe(true);
  });

  it('vrátí false pokud je výška 0', () => {
    expect(isVesselConfigured({ ...mockVessel, heightM: 0 })).toBe(false);
  });

  it('vrátí false pokud je ponor 0', () => {
    expect(isVesselConfigured({ ...mockVessel, draftM: 0 })).toBe(false);
  });

  it('vrátí false pro výchozí (nulové) parametry lodi', () => {
    const emptyVessel: Vessel = {
      name: '',
      heightM: 0,
      widthM: 0,
      draftM: 0,
      lengthM: 0,
      speedKmh: 0,
    };
    expect(isVesselConfigured(emptyVessel)).toBe(false);
  });
});

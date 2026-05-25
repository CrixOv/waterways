import { SAFETY_MARGINS } from '@/constants';
import {
  Vessel,
  Bridge,
  Lock,
  ClearanceCheck,
  ClearanceStatus,
  VesselClearance,
} from '@/domain/types';

/**
 * Vypočítá status průjezdu pro jednu dimenzi.
 */
function checkDimension(
  availableM: number | null,
  vesselDimensionM: number,
  marginM: number,
): ClearanceCheck {
  const requiredM = vesselDimensionM + marginM;

  if (availableM === null) {
    return {
      status: 'unknown',
      availableM: null,
      requiredM,
      marginM: null,
    };
  }

  const diff = availableM - requiredM;
  let status: ClearanceStatus;

  if (diff < 0) {
    status = 'blocked';
  } else if (diff < marginM) {
    // Vejde se s rezervou, ale těsně (méně než plná bezpečnostní rezerva)
    status = 'caution';
  } else {
    status = 'ok';
  }

  return {
    status,
    availableM,
    requiredM,
    marginM: diff,
  };
}

/**
 * Určí nejhorší status z pole kontrol.
 */
function worstStatus(statuses: ClearanceStatus[]): ClearanceStatus {
  const priority: Record<ClearanceStatus, number> = {
    ok: 0,
    unknown: 1,
    caution: 2,
    blocked: 3,
  };
  return statuses.reduce((worst, s) =>
    priority[s] > priority[worst] ? s : worst,
  );
}

/**
 * Zkontroluje, zda plavidlo projede pod mostem.
 */
export function checkBridgeClearance(
  vessel: Vessel,
  bridge: Bridge,
): VesselClearance {
  const height = checkDimension(
    bridge.clearanceHeightM,
    vessel.heightM,
    SAFETY_MARGINS.heightMarginM,
  );
  const width = checkDimension(
    bridge.clearanceWidthM,
    vessel.widthM,
    SAFETY_MARGINS.widthMarginM,
  );

  return {
    height,
    width,
    overall: worstStatus([height.status, width.status]),
  };
}

/**
 * Zkontroluje, zda plavidlo projede plavební komorou.
 */
export function checkLockClearance(
  vessel: Vessel,
  lock: Lock,
): VesselClearance {
  const height = checkDimension(
    lock.clearanceHeightM,
    vessel.heightM,
    SAFETY_MARGINS.heightMarginM,
  );
  const width = checkDimension(
    lock.chamberWidthM,
    vessel.widthM,
    SAFETY_MARGINS.widthMarginM,
  );

  return {
    height,
    width,
    overall: worstStatus([height.status, width.status]),
  };
}

/**
 * Zkontroluje, zda je hloubka vody dostatečná pro plavidlo.
 */
export function checkDepthClearance(
  vessel: Vessel,
  depthM: number | null,
): ClearanceCheck {
  return checkDimension(depthM, vessel.draftM, SAFETY_MARGINS.depthMarginM);
}

/**
 * Vrátí true pokud jsou parametry lodi vyplněny (nenulové).
 */
export function isVesselConfigured(vessel: Vessel): boolean {
  return (
    vessel.heightM > 0 &&
    vessel.widthM > 0 &&
    vessel.draftM > 0 &&
    vessel.lengthM > 0 &&
    vessel.speedKmh > 0
  );
}

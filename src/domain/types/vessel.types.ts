/**
 * Parametry plavidla zadané uživatelem
 */
export interface Vessel {
  /** Název / název lodi */
  name: string;
  /** Výška nad hladinou vody v metrech (air draft) */
  heightM: number;
  /** Šířka plavidla v metrech */
  widthM: number;
  /** Ponor v metrech */
  draftM: number;
  /** Délka plavidla v metrech */
  lengthM: number;
  /** Průměrná cestovní rychlost v km/h */
  speedKmh: number;
}

/**
 * Výsledek kontroly, zda plavidlo projde překážkou
 */
export type ClearanceStatus = 'ok' | 'caution' | 'blocked' | 'unknown';

/**
 * Detail kontroly průjezdu jednou dimenzí
 */
export interface ClearanceCheck {
  status: ClearanceStatus;
  /** Dostupná hodnota v metrech (např. výška mostu) */
  availableM: number | null;
  /** Požadovaná hodnota lodi v metrech (včetně bezpečnostní rezervy) */
  requiredM: number;
  /** Rozdíl v metrech (kladný = v pořádku, záporný = problém) */
  marginM: number | null;
}

/**
 * Kompletní výsledek kontroly průjezdu (most / komora)
 */
export interface VesselClearance {
  height: ClearanceCheck;
  width: ClearanceCheck;
  /** Celkový status – nejhorší z jednotlivých kontrol */
  overall: ClearanceStatus;
}

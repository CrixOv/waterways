import { Coordinate } from './geo.types';

/**
 * Typ mostu
 */
export type BridgeType =
  | 'fixed'       // pevný most
  | 'movable'     // pohyblivý most (zdvihací, otočný, ...)
  | 'swing'       // otočný most
  | 'lift'        // zdvihací most
  | 'bascule'     // padací most
  | 'unknown';

/**
 * Most nad vodní cestou
 */
export interface Bridge {
  /** OSM ID */
  id: string;
  /** Název mostu */
  name: string | null;
  /** Poloha středu mostu */
  coordinate: Coordinate;
  /** Průjezdná výška v metrech (vzdušná výška pod mostem) */
  clearanceHeightM: number | null;
  /** Průjezdná šířka v metrech */
  clearanceWidthM: number | null;
  /** Typ mostu */
  type: BridgeType;
  /** Maximální povolené zatížení v tunách */
  maxWeightT: number | null;
  /** Zda je most dočasně uzavřen */
  closed: boolean;
  /** Poznámky / omezení */
  note: string | null;
  /** OSM tagy (raw) */
  tags: Record<string, string>;
}

import { Coordinate } from './geo.types';

/**
 * Provozní hodiny plavební komory – jeden den
 */
export interface LockOperatingDay {
  /** Zkratka dne: 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su' */
  day: string;
  /** Čas otevření ve formátu HH:MM */
  opens: string | null;
  /** Čas zavření ve formátu HH:MM */
  closes: string | null;
  /** Zda je celý den zavřeno */
  closed: boolean;
}

/**
 * Provozní doba plavební komory
 */
export interface LockOperatingHours {
  /** Parsované provozní hodiny dle dní */
  days: LockOperatingDay[];
  /** Raw řetězec z OSM (opening_hours) */
  raw: string | null;
  /** Zda je komora aktuálně otevřena */
  isOpenNow: boolean | null;
}

/**
 * Plavební komora
 */
export interface Lock {
  /** OSM ID */
  id: string;
  /** Název plavební komory */
  name: string | null;
  /** Poloha komory */
  coordinate: Coordinate;
  /** Výška komory v metrech (průjezdná výška) */
  clearanceHeightM: number | null;
  /** Šířka komory v metrech (světlá šířka) */
  chamberWidthM: number | null;
  /** Délka komory v metrech (světlá délka) */
  chamberLengthM: number | null;
  /** Provozní doba */
  operatingHours: LockOperatingHours | null;
  /** Telefonní číslo na obsluhu */
  phone: string | null;
  /** Poplatek za průjezd */
  fee: string | null;
  /** Výškový rozdíl překonaný komorou v metrech */
  liftM: number | null;
  /** Zda je komora dočasně uzavřena */
  closed: boolean;
  /** Poznámky */
  note: string | null;
  /** Provozovatel */
  operator: string | null;
  /** OSM tagy (raw) */
  tags: Record<string, string>;
}

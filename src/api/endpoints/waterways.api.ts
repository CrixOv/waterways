import { BoundingBox, Waterway, Bridge, Lock, DepthSounding } from '@/domain/types';
import { fetchOverpass } from '../overpassClient';
import {
  buildWaterwaysQuery,
  buildBridgesQuery,
  buildLocksQuery,
  buildDepthSoundingsQuery,
} from '../overpassQueries';
import {
  parseWaterways,
  parseBridges,
  parseLocks,
  parseDepthSoundings,
} from '../osmParsers';

/**
 * Načte vodní cesty v oblasti.
 */
export async function fetchWaterways(
  bbox: BoundingBox,
  signal?: AbortSignal,
): Promise<Waterway[]> {
  const query = buildWaterwaysQuery(bbox);
  const response = await fetchOverpass(query, signal);
  return parseWaterways(response);
}

/**
 * Načte mosty v oblasti.
 */
export async function fetchBridges(
  bbox: BoundingBox,
  signal?: AbortSignal,
): Promise<Bridge[]> {
  const query = buildBridgesQuery(bbox);
  const response = await fetchOverpass(query, signal);
  return parseBridges(response);
}

/**
 * Načte plavební komory v oblasti.
 */
export async function fetchLocks(
  bbox: BoundingBox,
  signal?: AbortSignal,
): Promise<Lock[]> {
  const query = buildLocksQuery(bbox);
  const response = await fetchOverpass(query, signal);
  return parseLocks(response);
}

/**
 * Načte hloubkové sondáže v oblasti.
 */
export async function fetchDepthSoundings(
  bbox: BoundingBox,
  signal?: AbortSignal,
): Promise<DepthSounding[]> {
  const query = buildDepthSoundingsQuery(bbox);
  const response = await fetchOverpass(query, signal);
  return parseDepthSoundings(response);
}

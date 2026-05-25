import { OVERPASS_API_URL } from '@/constants';
import { overpassResponseSchema, OverpassResponse } from '@/domain/schemas';

const OVERPASS_MIRRORS = [
  OVERPASS_API_URL,
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.openstreetmap.fr/api/interpreter',
].filter((url, i, arr) => arr.indexOf(url) === i);

/**
 * Chyba Overpass API
 */
export class OverpassApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'OverpassApiError';
  }
}

/**
 * Chyba sítě (offline, timeout)
 */
export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

const MIRROR_TIMEOUT_MS = 70_000; // 10 s over server's [timeout:60]

async function tryFetch(url: string, query: string, signal?: AbortSignal): Promise<OverpassResponse> {
  const body = new URLSearchParams({ data: query });

  // Per-mirror timeout — abort this attempt if the mirror is unresponsive
  const mirrorController = new AbortController();
  const timeoutId = setTimeout(() => mirrorController.abort(), MIRROR_TIMEOUT_MS);
  if (signal) {
    signal.addEventListener('abort', () => mirrorController.abort(), { once: true });
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: mirrorController.signal,
    });
  } catch (err) {
    // Re-raise the *caller's* abort so the mirror loop stops
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    throw new NetworkError(`Nelze se připojit k ${url}`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new OverpassApiError(response.status, `Overpass vrátilo chybu: ${response.status}`);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new OverpassApiError(0, 'Nepodařilo se parsovat odpověď Overpass API');
  }

  const parsed = overpassResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new OverpassApiError(0, 'Neočekávaný formát odpovědi Overpass API');
  }

  return parsed.data;
}

/**
 * Odešle Overpass QL dotaz a vrátí parsovanou odpověď.
 * Při selhání primárního serveru automaticky zkusí záložní mirror.
 */
export async function fetchOverpass(
  query: string,
  signal?: AbortSignal,
): Promise<OverpassResponse> {
  let lastError: unknown;

  for (const url of OVERPASS_MIRRORS) {
    try {
      return await tryFetch(url, query, signal);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') throw err;
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new NetworkError('Nepodařilo se připojit k Overpass API');
}

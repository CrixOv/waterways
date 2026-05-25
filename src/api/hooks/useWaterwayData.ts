import { useQuery } from '@tanstack/react-query';
import { BoundingBox } from '@/domain/types';
import {
  fetchWaterways,
  fetchBridges,
  fetchLocks,
  fetchDepthSoundings,
} from '../endpoints/waterways.api';

/**
 * Cache klíče pro TanStack Query.
 * Bbox zaokrouhlíme na 3 desetinná místa – zabrání zbytečným re-fetchům
 * při malých pohybech mapy.
 */
function roundBbox(bbox: BoundingBox, decimals = 3): BoundingBox {
  const f = 10 ** decimals;
  return {
    minLat: Math.floor(bbox.minLat * f) / f,
    maxLat: Math.ceil(bbox.maxLat * f) / f,
    minLon: Math.floor(bbox.minLon * f) / f,
    maxLon: Math.ceil(bbox.maxLon * f) / f,
  };
}

export const waterwayKeys = {
  all: ['waterways'] as const,
  byBbox: (bbox: BoundingBox) => [...waterwayKeys.all, roundBbox(bbox)] as const,
  bridges: (bbox: BoundingBox) => ['bridges', roundBbox(bbox)] as const,
  locks: (bbox: BoundingBox) => ['locks', roundBbox(bbox)] as const,
  depths: (bbox: BoundingBox) => ['depth-soundings', roundBbox(bbox)] as const,
};

/**
 * Hook pro načtení vodních cest v oblasti.
 * Automaticky se přenačte při změně bbox (zaokrouhleného).
 */
export function useWaterways(bbox: BoundingBox | null) {
  return useQuery({
    queryKey: bbox ? waterwayKeys.byBbox(bbox) : ['waterways', 'disabled'],
    queryFn: ({ signal }) => fetchWaterways(bbox!, signal),
    enabled: bbox !== null,
    staleTime: 10 * 60 * 1000,   // 10 minut – vodní cesty se nemění
    gcTime: 60 * 60 * 1000,       // 1 hodina v cache
    retry: 2,
    retryDelay: (attempt) => Math.min(5_000 * 2 ** attempt, 30_000),
  });
}

/**
 * Hook pro načtení mostů v oblasti.
 */
export function useBridges(bbox: BoundingBox | null) {
  return useQuery({
    queryKey: bbox ? waterwayKeys.bridges(bbox) : ['bridges', 'disabled'],
    queryFn: ({ signal }) => fetchBridges(bbox!, signal),
    enabled: bbox !== null,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
    retryDelay: (attempt) => Math.min(5_000 * 2 ** attempt, 30_000),
  });
}

/**
 * Hook pro načtení plavebních komor v oblasti.
 */
export function useLocks(bbox: BoundingBox | null) {
  return useQuery({
    queryKey: bbox ? waterwayKeys.locks(bbox) : ['locks', 'disabled'],
    queryFn: ({ signal }) => fetchLocks(bbox!, signal),
    enabled: bbox !== null,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
    retryDelay: (attempt) => Math.min(5_000 * 2 ** attempt, 30_000),
  });
}

/**
 * Hook pro načtení hloubkových sondáží v oblasti.
 */
export function useDepthSoundings(bbox: BoundingBox | null) {
  return useQuery({
    queryKey: bbox ? waterwayKeys.depths(bbox) : ['depths', 'disabled'],
    queryFn: ({ signal }) => fetchDepthSoundings(bbox!, signal),
    enabled: bbox !== null,
    staleTime: 30 * 60 * 1000,   // 30 minut – měření hloubky jsou stabilní
    gcTime: 2 * 60 * 60 * 1000,  // 2 hodiny v cache
    retry: 1,
  });
}

/**
 * Agregovaný hook – načte vše najednou pro danou oblast.
 * Vrátí kombinovaný loading/error stav.
 */
export function useMapData(bbox: BoundingBox | null) {
  const waterways = useWaterways(bbox);
  const bridges = useBridges(bbox);
  const locks = useLocks(bbox);
  const depths = useDepthSoundings(bbox);

  return {
    waterways: waterways.data ?? [],
    bridges: bridges.data ?? [],
    locks: locks.data ?? [],
    depths: depths.data ?? [],
    isLoading:
      waterways.isLoading ||
      bridges.isLoading ||
      locks.isLoading ||
      depths.isLoading,
    isError:
      waterways.isError ||
      bridges.isError ||
      locks.isError ||
      depths.isError,
    error:
      waterways.error ??
      bridges.error ??
      locks.error ??
      depths.error,
    refetch: () => {
      void waterways.refetch();
      void bridges.refetch();
      void locks.refetch();
      void depths.refetch();
    },
  };
}

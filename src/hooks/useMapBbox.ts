import { useCallback, useRef } from 'react';
import { BoundingBox, Coordinate } from '@/domain/types';
import { useMapStore } from '@/store/map.store';
import { createBoundingBox } from '@/domain/utils';

const MIN_ZOOM_FOR_FETCH = 11;
const MIN_MOVE_M = 3_000;

function getRadiusForZoom(zoom: number): number {
  if (zoom >= 14) return 6_000;
  if (zoom >= 12) return 10_000;
  return 15_000;
}

/**
 * Hook pro správu bbox pro načítání dat.
 * Data se načítají pouze při zoom ≥ 11. Radius se zmenšuje se zoomem
 * aby Overpass API dotazy byly rychlé (max ~15 km, 6–15 s).
 */
export function useMapBbox() {
  const { setDataBbox, dataBbox } = useMapStore();
  const lastCenterRef = useRef<Coordinate | null>(null);
  const lastZoomRef = useRef<number>(0);

  const updateBboxFromCenter = useCallback(
    (center: Coordinate, zoom: number) => {
      if (zoom < MIN_ZOOM_FOR_FETCH) return;

      const last = lastCenterRef.current;
      const lastZoom = lastZoomRef.current;

      if (last) {
        const { distanceBetween } = require('@/domain/utils');
        const moved: number = distanceBetween(last, center);
        const zoomChanged = Math.abs(zoom - lastZoom) >= 1;
        if (moved < MIN_MOVE_M && !zoomChanged) return;
      }

      lastCenterRef.current = center;
      lastZoomRef.current = zoom;
      const bbox = createBoundingBox(center, getRadiusForZoom(zoom));
      setDataBbox(bbox);
    },
    [setDataBbox],
  );

  return { dataBbox, updateBboxFromCenter };
}

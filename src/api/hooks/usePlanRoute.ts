import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Coordinate, PlannedRoute } from '@/domain/types';
import { planRoute } from '../endpoints/route.api';

export const routeKeys = {
  all: ['routes'] as const,
  active: () => [...routeKeys.all, 'active'] as const,
};

/**
 * Hook pro plánování trasy A→B.
 * Používá mutation (ne query) – trasa se plánuje na vyžádání.
 */
export function usePlanRoute() {
  return useMutation<
    PlannedRoute,
    Error,
    { origin: Coordinate; destination: Coordinate }
  >({
    mutationFn: ({ origin, destination }) => planRoute(origin, destination),
    retry: 1,
  });
}

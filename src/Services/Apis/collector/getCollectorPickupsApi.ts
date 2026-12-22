import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiOrder } from '../orders/types';
import { collectorKeys, toPickupRequestItem, useIsCollector } from './types';

export type CollectorPickupFilter =
  | 'PENDING'
  | 'ACTIVE'
  | 'UPCOMING'
  | 'COMPLETED'
  | 'CANCELLED';

export type GetCollectorPickupsApiResponse = ApiResponse<{ data: ApiOrder[] }>;

/** GET collector/pick-ups?status= */
export const getCollectorPickupsApi = async (status: CollectorPickupFilter) =>
  unwrap(
    await fetchData<GetCollectorPickupsApiResponse>(
      ENDPOINTS.collectorPickups,
      {
        status,
      },
    ),
  ).data;

/**
 * Pickups assigned to the collector. Defaults to everything still to be collected
 * ("My Pickups"); pass COMPLETED for history.
 */
export const useCollectorPickups = (
  filter: CollectorPickupFilter = 'PENDING',
) => {
  const enabled = useIsCollector();
  const query = useQuery({
    queryKey: collectorKeys.pickups(filter),
    queryFn: () => getCollectorPickupsApi(filter),
    enabled,
  });

  const pickups = useMemo(
    () => (query.data ?? []).map(toPickupRequestItem),
    [query.data],
  );

  return { pickups, myPickups: pickups, orders: query.data ?? [], query };
};

const ALL_COLLECTOR_FILTERS: CollectorPickupFilter[] = [
  'PENDING',
  'COMPLETED',
  'CANCELLED',
];

/**
 * Fetches all collector pickups across Pending, Completed, and Cancelled
 * (deduplicated by _id) for dynamic notification syncing.
 */
export const useCollectorAllPickups = () => {
  const enabled = useIsCollector();
  return useQuery({
    queryKey: collectorKeys.pickups('ALL'),
    queryFn: async () => {
      const results = await Promise.allSettled(
        ALL_COLLECTOR_FILTERS.map(status => getCollectorPickupsApi(status)),
      );
      const fulfilled = results.filter(
        (r): r is PromiseFulfilledResult<ApiOrder[]> => r.status === 'fulfilled',
      );
      if (fulfilled.length === 0) {
        const firstRejected = results.find(
          (r): r is PromiseRejectedResult => r.status === 'rejected',
        );
        throw firstRejected?.reason ?? new Error('Failed to load pickups');
      }
      const seen = new Set<string>();
      const merged: ApiOrder[] = [];
      for (const res of fulfilled) {
        for (const order of res.value) {
          if (order?._id && !seen.has(order._id)) {
            seen.add(order._id);
            merged.push(order);
          }
        }
      }
      return merged;
    },
    enabled,
  });
};

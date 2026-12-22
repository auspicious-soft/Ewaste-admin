import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiOrder } from '../orders/types';
import { collectorKeys, toPickupRequestItem, useIsCollector } from './types';

export interface ApiCollectorDashboard {
  pickUps: number;
  completed: number;
  pending: number;
  activePickups: ApiOrder[];
  upcomingPickups: ApiOrder[];
}

export type GetCollectorDashboardApiResponse = ApiResponse<ApiCollectorDashboard>;

/** GET collector/dashboard */
export const getCollectorDashboardApi = async () =>
  unwrap(
    await fetchData<GetCollectorDashboardApiResponse>(
      ENDPOINTS.collectorDashboard,
    ),
  );

/** Today's overview + today's (active) and upcoming pickups. */
export const useCollectorDashboard = () => {
  const enabled = useIsCollector();
  const query = useQuery({
    queryKey: collectorKeys.dashboard,
    queryFn: getCollectorDashboardApi,
    enabled,
  });

  const data = useMemo(
    () => ({
      pickUps: query.data?.pickUps ?? 0,
      completed: query.data?.completed ?? 0,
      pending: query.data?.pending ?? 0,
      activePickups: (query.data?.activePickups ?? []).map(toPickupRequestItem),
      upcomingPickups: (query.data?.upcomingPickups ?? []).map(
        toPickupRequestItem,
      ),
    }),
    [query.data],
  );

  return { ...data, query };
};

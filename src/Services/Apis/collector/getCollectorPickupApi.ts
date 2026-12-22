import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiOrder } from '../orders/types';
import { collectorKeys, useIsCollector } from './types';

export type GetCollectorPickupApiResponse = ApiResponse<{ data: ApiOrder }>;

/** GET collector/pick-ups/{id} */
export const getCollectorPickupApi = async (id: string) =>
  unwrap(
    await fetchData<GetCollectorPickupApiResponse>(
      ENDPOINTS.collectorPickupById(id),
    ),
  ).data;

export const useCollectorPickup = (id?: string) => {
  const enabled = useIsCollector() && !!id;
  return useQuery({
    queryKey: collectorKeys.pickup(id ?? ''),
    queryFn: () => getCollectorPickupApi(id as string),
    enabled,
  });
};

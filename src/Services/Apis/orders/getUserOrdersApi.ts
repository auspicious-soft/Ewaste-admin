import { useQuery } from '@tanstack/react-query';

import {
  getLocalStorageData,
  storeLocalStorageData,
} from '../../../Utilities/Storage';
import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { type ApiOrder, orderKeys, useIsUser } from './types';

export type UserOrderFilter = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export type GetUserOrdersApiResponse = ApiResponse<{ data: ApiOrder[] }>;

/** GET user/orders?status= */
export const getUserOrdersApi = async (status?: UserOrderFilter) =>
  unwrap(
    await fetchData<GetUserOrdersApiResponse>(
      ENDPOINTS.orders,
      status ? { status } : undefined,
    ),
  ).data;

/**
 * Orders of the logged-in user. No filter = all orders.
 * `refetchInterval` (ms) re-fetches the list periodically while the screen is mounted.
 */
export const useUserOrders = (
  filter?: UserOrderFilter,
  options: { refetchInterval?: number | false } = {},
) => {
  const enabled = useIsUser();
  return useQuery({
    queryKey: orderKeys.list(filter ?? 'ALL'),
    queryFn: () => getUserOrdersApi(filter),
    enabled,
    refetchInterval: options.refetchInterval,
  });
};

// ---- "Pickup Collected?" modal helpers (used with completed orders) ----

/** AsyncStorage key: ids of collected orders whose modal was already shown. */
const COLLECTED_SEEN_KEY = 'collectedModalSeen';
/** Only orders collected within this window trigger the modal. */
const COLLECTED_MODAL_WINDOW_MS = 48 * 60 * 60 * 1000;

const getSeenCollectedIds = async (): Promise<string[]> => {
  const value = await getLocalStorageData(COLLECTED_SEEN_KEY);
  return Array.isArray(value) ? value : [];
};

/**
 * The newest order a collector marked collected recently that the customer has not
 * seen the "Pickup Collected?" modal for yet, or null.
 */
export const findUnseenCollectedOrder = async (
  completedOrders: ApiOrder[] = [],
): Promise<ApiOrder | null> => {
  const seen = await getSeenCollectedIds();
  return (
    completedOrders.find(
      order =>
        !!order.collectedAt &&
        Date.now() - new Date(order.collectedAt).getTime() <
          COLLECTED_MODAL_WINDOW_MS &&
        !seen.includes(order._id),
    ) ?? null
  );
};

/** Remembers that the modal was shown for this order, so it opens only once. */
export const markCollectedOrderSeen = async (orderId: string) => {
  const seen = await getSeenCollectedIds();
  if (!seen.includes(orderId)) {
    // keep the list short - old ids fall outside the time window anyway
    await storeLocalStorageData(
      COLLECTED_SEEN_KEY,
      [orderId, ...seen].slice(0, 50),
    );
  }
};

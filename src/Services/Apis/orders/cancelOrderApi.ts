import { type ApiResponse, putData, queryClient, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { type ApiOrder, invalidateOrders, orderKeys } from './types';

export interface CancelOrderPayload {
  reason?: string;
}

export type CancelOrderApiResponse = ApiResponse<ApiOrder>;

/** PUT user/orders/{id}/cancel */
export const cancelOrderApi = async (id: string, reason?: string) =>
  unwrap(
    await putData<CancelOrderApiResponse>(ENDPOINTS.cancelOrder(id), {
      reason,
    } satisfies CancelOrderPayload),
  );

export const cancelPickupOrder = async (id: string, reason?: string) => {
  const order = await cancelOrderApi(id, reason);
  queryClient.setQueryData(orderKeys.detail(id), order);
  invalidateOrders();
  return order;
};

import { type ApiResponse, putData, queryClient, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiOrder, ApiPaymentMethod } from '../orders/types';
import { refreshProfile } from '../profile/types';
import { collectorKeys } from './types';

export interface CompletePickupPayload {
  pickupId: string;
  amount: number;
  paymentMethod: ApiPaymentMethod;
}

export type CompletePickupApiResponse = ApiResponse<{ data: ApiOrder }>;

/** PUT collector/pick-ups - marks a pickup collected. */
export const completePickupApi = async (payload: CompletePickupPayload) =>
  unwrap(
    await putData<CompletePickupApiResponse>(
      ENDPOINTS.collectorPickups,
      payload,
    ),
  ).data;

/** Marks a pickup collected with the amount paid to the customer. Throws on failure. */
export const completeCollectorPickup = async (
  pickupId: string,
  amount: number,
  paymentMode: 'Cash' | 'UPI',
) => {
  const order = await completePickupApi({
    pickupId,
    amount,
    paymentMethod: paymentMode === 'Cash' ? 'CASH' : 'UPI',
  });
  queryClient.invalidateQueries({ queryKey: collectorKeys.all });
  refreshProfile();
  return order;
};

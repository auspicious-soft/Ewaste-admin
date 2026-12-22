import { type ApiResponse, postData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { uploadImagesApi } from '../uploadApi';
import {
  type ApiCategory,
  type ApiOrder,
  categoryIdToApi,
  invalidateOrders,
} from './types';

export interface PlaceOrderPayload {
  addressId: string;
  /** yyyy-MM-dd (IST) */
  date: string;
  /** a slot from meta-data, e.g. "08AM-10AM" */
  slot: string;
  items: { category: ApiCategory; quantity: number; images: string[] }[];
}

/** An item as picked on the Create Pickup screen. */
export interface NewPickupItem {
  categoryId: string;
  quantity: number;
  photos: string[];
}

export type PlaceOrderApiResponse = ApiResponse<ApiOrder>;

/** POST user/place-order */
export const placeOrderApi = async (payload: PlaceOrderPayload) =>
  unwrap(await postData<PlaceOrderApiResponse>(ENDPOINTS.placeOrder, payload));

/** Uploads the item photos, then books the pickup. Throws on failure. */
export const placePickupOrder = async (params: {
  addressId: string;
  date: string;
  slot: string;
  items: NewPickupItem[];
}) => {
  const items = await Promise.all(
    params.items.map(async item => ({
      category: categoryIdToApi(item.categoryId),
      quantity: item.quantity,
      images: item.photos.length ? await uploadImagesApi(item.photos) : [],
    })),
  );

  const order = await placeOrderApi({
    addressId: params.addressId,
    date: params.date,
    slot: params.slot,
    items,
  });
  invalidateOrders();
  return order;
};

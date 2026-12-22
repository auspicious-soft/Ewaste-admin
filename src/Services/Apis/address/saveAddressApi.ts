import { showToast } from '../../../Components/CustomToast';
import { getErrorMessage } from '../../../Utilities/Formatters';
import { type ApiResponse, postData, queryClient, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import {
  ADDRESSES_KEY,
  type AddressItem,
  type ApiAddress,
  invalidateAddresses,
  toAddressItem,
  toAddressPayload,
} from './types';

/** Body of POST user/address (create, or update when addressId is set). */
export interface AddressPayload {
  addressId?: string;
  addressLabel?: string;
  houseNumber?: string;
  area?: string;
  state?: string;
  city?: string;
  pinCode?: string | number;
  lat?: number;
  lng?: number;
  isPrimary?: boolean;
  instructions?: string;
}

export type SaveAddressApiResponse = ApiResponse<ApiAddress>;

/** POST user/address */
export const saveAddressApi = async (payload: AddressPayload) =>
  unwrap(await postData<SaveAddressApiResponse>(ENDPOINTS.addresses, payload));

/** Marks an address as the primary (selected) one. Optimistic. */
export const selectAddress = async (id: string) => {
  const previous = queryClient.getQueryData<ApiAddress[]>(ADDRESSES_KEY);
  queryClient.setQueryData<ApiAddress[]>(ADDRESSES_KEY, old =>
    old?.map(address => ({ ...address, isPrimary: address._id === id })),
  );
  try {
    await saveAddressApi({ addressId: id, isPrimary: true });
  } catch (error) {
    queryClient.setQueryData(ADDRESSES_KEY, previous);
    showToast({
      type: 'error',
      title: 'Error',
      message: getErrorMessage(error, 'Could not select address.'),
    });
  } finally {
    invalidateAddresses();
  }
};

/** Creates an address. Throws on failure (the form shows the message). */
export const addAddress = async (address: Omit<AddressItem, 'id'>) => {
  const saved = await saveAddressApi(toAddressPayload(address));
  await invalidateAddresses();
  return toAddressItem(saved);
};

/** Updates an address. Throws on failure (the form shows the message). */
export const updateAddress = async (address: AddressItem) => {
  const saved = await saveAddressApi({
    addressId: address.id,
    ...toAddressPayload(address),
    // There must always be one primary address: editing can make one primary,
    // but un-ticking "default" does not leave the user without one.
    isPrimary: address.isSelected ? true : undefined,
  });
  await invalidateAddresses();
  return toAddressItem(saved);
};

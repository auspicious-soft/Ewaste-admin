import { type ApiResponse, deleteData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { invalidateAddresses } from './types';

export type DeleteAddressApiResponse = ApiResponse<{}>;

/** DELETE user/address/{id} */
export const deleteAddressApi = async (id: string) =>
  unwrap(
    await deleteData<DeleteAddressApiResponse>(ENDPOINTS.addressById(id)),
  );

/** Deletes an address. Throws on failure. */
export const deleteAddress = async (id: string) => {
  await deleteAddressApi(id);
  await invalidateAddresses();
};

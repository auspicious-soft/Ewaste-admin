import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAppSelector } from '../../../Redux/store';
import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { deleteAddress } from './deleteAddressApi';
import { addAddress, selectAddress, updateAddress } from './saveAddressApi';
import {
  ADDRESSES_KEY,
  type AddressItem,
  type ApiAddress,
  toAddressItem,
} from './types';

export type GetAddressesApiResponse = ApiResponse<{ data: ApiAddress[] }>;

/** GET user/address */
export const getAddressesApi = async () =>
  unwrap(await fetchData<GetAddressesApiResponse>(ENDPOINTS.addresses)).data;

/** Saved addresses of the logged-in USER (collectors have none). */
export const useAddresses = () => {
  const role = useAppSelector(state => state?.user?.role);
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  const enabled = isAuthenticated && role === 'user';

  const query = useQuery({
    queryKey: ADDRESSES_KEY,
    queryFn: getAddressesApi,
    enabled,
  });

  const addresses = useMemo(
    () => (query.data ?? []).map(toAddressItem),
    [query.data],
  );
  const selectedAddress: AddressItem | undefined =
    addresses.find(item => item.isSelected) || addresses[0];

  // query.refetch is stable; depending on the whole `query` object would change this every render
  const { refetch: refetchQuery } = query;
  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    addresses,
    selectedAddress,
    isLoading: enabled && query.isLoading,
    isError: query.isError,
    refetch,
    selectAddress,
    addAddress,
    updateAddress,
    deleteAddress,
  };
};

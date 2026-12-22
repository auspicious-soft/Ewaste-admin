import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { type ApiOrder, orderKeys, useIsUser } from './types';

export type GetUserOrderApiResponse = ApiResponse<ApiOrder>;

/** GET user/orders/{id} */
export const getUserOrderApi = async (id: string) =>
  unwrap(await fetchData<GetUserOrderApiResponse>(ENDPOINTS.orderById(id)));

export const useUserOrder = (id?: string) => {
  const enabled = useIsUser() && !!id;
  return useQuery({
    queryKey: orderKeys.detail(id ?? ''),
    queryFn: () => getUserOrderApi(id as string),
    enabled,
  });
};

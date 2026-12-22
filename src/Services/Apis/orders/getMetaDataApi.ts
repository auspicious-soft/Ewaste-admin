import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { type ApiCategory, orderKeys, useIsUser } from './types';

export interface ApiMetaData {
  category: ApiCategory[];
  slots: string[];
  cancellationCutoffHours?: number;
}

export type GetMetaDataApiResponse = ApiResponse<ApiMetaData>;

/** GET user/meta-data - categories and time slots. */
export const getMetaDataApi = async () =>
  unwrap(await fetchData<GetMetaDataApiResponse>(ENDPOINTS.metaData));

export const useMetaData = () => {
  const enabled = useIsUser();
  return useQuery<ApiMetaData>({
    queryKey: orderKeys.metaData,
    queryFn: getMetaDataApi,
    enabled,
    staleTime: 60 * 60 * 1000,
  });
};

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { store, useAppDispatch, useAppSelector } from '../../../Redux/store';
import { setUser } from '../../../Redux/userSlice';
import { saveStoredUser } from '../../../Utilities/Storage';
import { type ApiResponse, fetchData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import {
  type ApiRolePrefix,
  type ApiUser,
  profileKey,
  toUserProfile,
} from './types';

export type GetProfileApiResponse = ApiResponse<ApiUser>;

/** GET {role}/profile */
export const getProfileApi = async (role: ApiRolePrefix) =>
  unwrap(await fetchData<GetProfileApiResponse>(ENDPOINTS.profile(role)));

/**
 * Keeps the logged-in user's profile (name, avatar, stats) in sync with the backend.
 * Mount it on screens that show profile data; the request is shared between them.
 */
export const useProfileSync = () => {
  const dispatch = useAppDispatch();
  const role = useAppSelector(state => state.user.role);
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);

  const query = useQuery({
    queryKey: profileKey(role),
    queryFn: () => getProfileApi(role),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    if (!query.data) {
      return;
    }
    const profile = toUserProfile(query.data);
    // Several screens mount this hook. Writing an identical profile would still replace
    // the redux object, re-render every screen that reads it and reset forms built from it.
    if (
      JSON.stringify(store.getState().user.user) === JSON.stringify(profile)
    ) {
      return;
    }
    dispatch(setUser(profile));
    saveStoredUser(profile).catch(() => {});
  }, [dispatch, query.data]);

  return query;
};

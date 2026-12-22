import { type UserRole } from '../../../Redux/userSlice';
import { type ApiResponse, clearSession, deleteData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiRolePrefix } from './types';

export type DeleteAccountApiResponse = ApiResponse<{}>;

/** DELETE {role}/profile */
export const deleteAccountApi = async (role: ApiRolePrefix) =>
  unwrap(await deleteData<DeleteAccountApiResponse>(ENDPOINTS.profile(role)));

/** Deletes the account on the backend, then clears the local session. */
export const deleteAccount = async (role: UserRole) => {
  await deleteAccountApi(role);
  await clearSession({ navigate: false });
};

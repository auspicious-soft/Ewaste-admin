import { type UserRole } from '../../../Redux/userSlice';
import { type ApiResponse, clearSession, postData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiRolePrefix } from './types';

export type LogoutApiResponse = ApiResponse<{}>;

/** POST {role}/logout */
export const logoutApi = async (role: ApiRolePrefix) =>
  unwrap(await postData<LogoutApiResponse>(ENDPOINTS.logout(role)));

/** Ends the session on the backend (best effort) and locally. */
export const logout = async (role: UserRole) => {
  try {
    await logoutApi(role);
  } catch {
    // Even if the server is unreachable the user must be logged out locally
  }
  await clearSession({ navigate: false });
};

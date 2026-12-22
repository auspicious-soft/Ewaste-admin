import { type ApiResponse, putData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiRolePrefix } from './types';

export type UpdateFcmTokenApiResponse = ApiResponse<{}>;

/**
 * PUT {role}/fcm-token  { fcmToken }
 * Saves this device's Firebase token on the logged-in account, so the backend can
 * send it push notifications. `null` stops pushes to this device.
 */
export const updateFcmTokenApi = async (
  role: ApiRolePrefix,
  fcmToken: string | null,
) =>
  unwrap(
    await putData<UpdateFcmTokenApiResponse>(ENDPOINTS.fcmToken(role), {
      fcmToken,
    }),
  );

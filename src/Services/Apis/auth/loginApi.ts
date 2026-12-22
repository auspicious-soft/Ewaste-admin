import { type ApiResponse, postData } from '../api';
import ENDPOINTS from '../endpoints';

export type UserAuthRole = 'USER' | 'COLLECTOR';

export interface UserAuthPayload {
  role: UserAuthRole;
  phoneNumber: number;
  /** Device FCM token; left out when the device has none (e.g. permission denied). */
  fcmToken?: string;
}

export interface UserAuthData {
  token: string;
}

export type UserAuthApiResponse = ApiResponse<UserAuthData>;

/** POST user-auth - sends the OTP to the phone number. */
export const userAuthApi = async (payload: UserAuthPayload) => {
  const res = await postData<UserAuthApiResponse>(ENDPOINTS.login, payload, {
    'x-user-type': payload.role,
  });

  return {
    status: res.status,
    ...res.data,
  };
};

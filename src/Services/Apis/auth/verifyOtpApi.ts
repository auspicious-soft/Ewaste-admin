import { type ApiResponse, postData } from '../api';
import ENDPOINTS from '../endpoints';
import type { ApiUser } from '../profile/types';
import type { UserAuthRole } from './loginApi';

export interface VerifyOtpPayload {
  otp: number;
  /**
   * Device FCM token. The backend saves it on the account once the OTP is correct
   * (otherwise it uses the one sent to user-auth).
   */
  fcmToken?: string;
}

/** The verified user's profile (incl. stats) plus the 30-day login token. */
export interface VerifyOtpData extends ApiUser {
  token: string;
}

export type VerifyOtpApiResponse = ApiResponse<VerifyOtpData>;

/** POST verify-otp - checks the OTP and returns the user + login token. */
export const verifyOtpApi = async (
  payload: VerifyOtpPayload,
  token: string,
  role: UserAuthRole,
) => {
  const res = await postData<VerifyOtpApiResponse>(
    ENDPOINTS.verifyOtp,
    payload,
    {
      Authorization: `Bearer ${token}`,
      'x-user-type': role,
    },
  );

  return {
    status: res.status,
    ...res.data,
  };
};

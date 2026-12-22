import { type UserRole } from '../../../Redux/userSlice';
import { isLocalFileUri } from '../../../Utilities/Formatters';
import { type ApiResponse, putData, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import { uploadImagesApi } from '../uploadApi';
import { type ApiRolePrefix, type ApiUser, applyProfile } from './types';

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  image?: string | null;
  area?: string;
  state?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
}

export type UpdateProfileApiResponse = ApiResponse<ApiUser>;

/** PUT {role}/profile */
export const updateProfileApi = async (
  role: ApiRolePrefix,
  payload: UpdateProfilePayload,
) =>
  unwrap(
    await putData<UpdateProfileApiResponse>(ENDPOINTS.profile(role), payload),
  );

/**
 * Saves the profile. `avatarUri` may be a freshly picked local file (uploaded first),
 * the current remote URL (left untouched) or null (photo removed).
 */
export const saveProfile = async (
  role: UserRole,
  payload: Omit<UpdateProfilePayload, 'image'>,
  avatar: { uri: string | null; changed: boolean },
) => {
  let image: string | null | undefined;
  if (avatar.changed) {
    image =
      avatar.uri && isLocalFileUri(avatar.uri)
        ? (await uploadImagesApi([avatar.uri]))[0]
        : avatar.uri;
  }

  const updated = await updateProfileApi(role, {
    ...payload,
    ...(image !== undefined ? { image } : {}),
  });
  return applyProfile(updated);
};

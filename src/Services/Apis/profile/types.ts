import { store } from '../../../Redux/store';
import {
  setUser,
  type UserProfile,
  type UserRole,
} from '../../../Redux/userSlice';
import { resolveImageUrl } from '../../../Utilities/Formatters';
import { saveStoredUser } from '../../../Utilities/Storage';
import { queryClient } from '../api';

export type ApiRole = 'USER' | 'COLLECTOR';

/** Backend route prefix for the logged-in role. */
export type ApiRolePrefix = 'user' | 'collector';

export interface ApiUserStats {
  completed: number;
  active: number;
  cancelled: number;
  totalAmount: number;
}

/** User as returned by the backend. */
export interface ApiUser {
  _id: string;
  firstName?: string | null;
  lastName?: string | null;
  image?: string | null;
  role: ApiRole;
  countryCode?: string;
  phoneNumber: number;
  isPhoneVerified?: boolean;
  state?: string;
  city?: string;
  area?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  status?: string;
  stats?: ApiUserStats;
}

export const toUserProfile = (user: ApiUser): UserProfile => {
  const role: UserRole = user.role === 'COLLECTOR' ? 'collector' : 'user';
  const firstName = user.firstName ?? '';
  const lastName = user.lastName ?? '';
  return {
    id: user._id,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`.trim(),
    mobileNumber: user.phoneNumber ? String(user.phoneNumber) : '',
    countryCode: user.countryCode || '+91',
    avatar: resolveImageUrl(user.image),
    role,
    collectorId:
      role === 'collector'
        ? `RV-${user._id.slice(-6).toUpperCase()}`
        : undefined,
    sector: user.area ?? '',
    state: user.state ?? '',
    city: user.city ?? '',
    pinCode: user.pinCode ?? '',
    location: [user.area, user.city].filter(Boolean).join(', '),
    coordinates:
      typeof user.lat === 'number' && typeof user.lng === 'number'
        ? { latitude: user.lat, longitude: user.lng }
        : undefined,
    isVerified: user.isPhoneVerified ?? true,
    stats: {
      completed: user.stats?.completed ?? 0,
      totalSpent: user.stats?.totalAmount ?? 0,
      active: user.stats?.active ?? 0,
    },
  };
};

/** React Query cache key of the profile. */
export const profileKey = (role: UserRole) => ['profile', role] as const;

/** Stores a backend user in redux, AsyncStorage and the query cache. */
export const applyProfile = async (apiUser: ApiUser) => {
  const profile = toUserProfile(apiUser);
  store.dispatch(setUser(profile));
  queryClient.setQueryData(profileKey(profile.role), apiUser);
  await saveStoredUser(profile);
  return profile;
};

/** Re-fetches the profile (e.g. after an order changes the stats). */
export const refreshProfile = () =>
  queryClient.invalidateQueries({ queryKey: ['profile'] });

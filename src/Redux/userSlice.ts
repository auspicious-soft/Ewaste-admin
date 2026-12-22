import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'user' | 'collector';

export interface UserCoordinates {
  latitude: number;
  longitude: number;
}

export interface UserStats {
  completed: number;
  totalSpent: number;
  active: number;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  mobileNumber: string;
  countryCode: string;
  email?: string;
  avatar?: string | null;
  role: UserRole;
  collectorId?: string;
  sector?: string;
  state?: string;
  city?: string;
  pinCode?: string;
  location?: string;
  coordinates?: UserCoordinates;
  isVerified?: boolean;
  stats?: UserStats;
}

export interface SetCredentialsPayload {
  user?: UserProfile | null;
  accessToken: string;
  role?: UserRole;
}

export interface HydrateSessionPayload {
  accessToken: string | null;
  user: UserProfile | null;
  role: UserRole;
}

interface UserState {
  user: UserProfile | null;
  role: UserRole;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  user: null,
  role: 'user',
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setHydratedSession(state, action: PayloadAction<HydrateSessionPayload>) {
      const { accessToken, user, role } = action.payload;
      state.accessToken = accessToken;
      state.user = user;
      state.role = role;
      state.isAuthenticated = Boolean(accessToken);
      state.isHydrated = true;
      state.loading = false;
      state.error = null;
    },

    setHydrationComplete(state) {
      state.isHydrated = true;
      state.loading = false;
    },

    setCredentials(state, action: PayloadAction<SetCredentialsPayload>) {
      const { user, accessToken, role } = action.payload;
      state.accessToken = accessToken;
      if (user !== undefined) {
        state.user = user;
      }
      state.role = role ?? user?.role ?? state.role;
      state.isAuthenticated = Boolean(accessToken);
      state.loading = false;
      state.error = null;
    },

    setUser(state, action: PayloadAction<UserProfile | null>) {
      state.user = action.payload;
      if (action.payload?.role) {
        state.role = action.payload.role;
      }
      state.loading = false;
      state.error = null;
    },

    updateUserProfile(state, action: PayloadAction<Partial<UserProfile>>) {
      const updates = action.payload;
      if (state.user) {
        state.user = {
          ...state.user,
          ...updates,
          fullName:
            updates.fullName ??
            (`${updates.firstName ?? state.user.firstName} ${
              updates.lastName ?? state.user.lastName
            }`.trim() ||
              state.user.fullName),
        };
      } else {
        const firstName = updates.firstName ?? '';
        const lastName = updates.lastName ?? '';
        state.user = {
          id: updates.id ?? 'local-user',
          firstName,
          lastName,
          fullName: updates.fullName ?? `${firstName} ${lastName}`.trim(),
          mobileNumber: updates.mobileNumber ?? '',
          countryCode: updates.countryCode ?? '+91',
          role: updates.role ?? state.role,
          ...updates,
        };
      }
      if (updates.role) {
        state.role = updates.role;
      }
    },

    setRole(state, action: PayloadAction<UserRole>) {
      state.role = action.payload;
      if (state.user) {
        state.user.role = action.payload;
      }
    },

    setToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.isAuthenticated = Boolean(action.payload);
    },

    setUserLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },

    setUserError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.loading = false;
    },

    clearUser(state) {
      state.user = null;
      state.role = 'user';
      state.accessToken = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setHydratedSession,
  setHydrationComplete,
  setCredentials,
  setUser,
  updateUserProfile,
  setRole,
  setToken,
  setUserLoading,
  setUserError,
  clearUser,
} = userSlice.actions;

export default userSlice.reducer;

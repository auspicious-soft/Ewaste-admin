/**
 * Main API setup used by every API file in this folder:
 *   1. Common types
 *   2. Axios instance (base URL, token header, error handling)
 *   3. Request helpers (fetchData / postData / putData / deleteData ...)
 *   4. React Query client
 *   5. Session (log out locally when the token is rejected)
 */
import { API_BASE_URL } from '@env';
import axios from 'axios';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClient } from '@tanstack/react-query';
import { CommonActions } from '@react-navigation/native';

import { store } from '../../Redux/store';
import { clearUser } from '../../Redux/userSlice';
import STORAGE_KEYS from '../../Utilities/Constants';
import { normalizeApiBaseUrl } from '../../Utilities/Formatters';
import {
  clearStoredSession,
  getLocalStorageData,
} from '../../Utilities/Storage';
import { navigationRef } from '../NavigationService';

// ============================================================================
// 1. Common types
// ============================================================================

/** Every backend response looks like { success, message, data }. */
export type ApiResponse<T> = {
  data: T;
  message: string;
  success: boolean;
};

export interface ApiError {
  success?: boolean;
  message: string;
  status?: number;
  requiresLogin?: boolean;
  isCancelled?: boolean;
}

// ============================================================================
// 2. Axios instance
// ============================================================================

const BASE_URL = normalizeApiBaseUrl(API_BASE_URL);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Lets requests through ngrok's free-tier browser warning page
    'ngrok-skip-browser-warning': 'true',
  },
});

api.interceptors.request.use(
  async config => {
    const [token, role] = await Promise.all([
      getLocalStorageData(STORAGE_KEYS.token),
      getLocalStorageData(STORAGE_KEYS.role),
    ]);

    if (!config.headers['x-user-type']) {
      config.headers['x-user-type'] =
        role === 'collector' ? 'COLLECTOR' : 'USER';
    }
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  error => Promise.reject(error),
);

const extractErrorMessage = (data: any, fallback: string): string => {
  if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) {
    return data.trim();
  }
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
    if (typeof data.msg === 'string' && data.msg.trim()) {
      return data.msg;
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const first = data.errors[0];
      if (typeof first === 'string' && first.trim()) {
        return first;
      }
      if (typeof first?.message === 'string' && first.message.trim()) {
        return first.message;
      }
    }
  }
  return fallback;
};

api.interceptors.response.use(
  response => response,
  async error => {
    if (axios.isCancel(error)) {
      return Promise.reject({
        success: false,
        message: 'Request Aborted',
        isCancelled: true,
      });
    }

    if (error.response) {
      const { status, data } = error.response;
      const message = extractErrorMessage(
        data,
        `Request failed with status ${status}`,
      );
      const body = data && typeof data === 'object' ? data : {};

      if (status === 401) {
        // Logged-in session rejected (expired / logged in elsewhere / deleted):
        // clear it and go back to Login. During OTP login there is no session yet,
        // so the screen just shows the message.
        await handleSessionExpired();
        return Promise.reject({
          ...body,
          success: false,
          message,
          status,
          requiresLogin: true,
        });
      }

      if (__DEV__) {
        console.warn(
          'API Error:',
          status,
          message,
          error.config?.baseURL,
          error.config?.url,
        );
      }

      return Promise.reject({
        ...body,
        success: false,
        message,
        status,
      });
    }

    if (__DEV__) {
      console.warn(
        'Network Error:',
        error.message,
        error.config?.baseURL,
        error.config?.url,
      );
    }

    return Promise.reject({
      success: false,
      message:
        'Could not reach the server. Check your internet connection and try again.',
    });
  },
);

// ============================================================================
// 3. Request helpers
// ============================================================================

export const fetchData = <T>(endpoint: string, params?: any, headers?: any) =>
  api.get<T>(endpoint, { params, headers });

export const postData = <T>(endpoint: string, data?: any, headers?: any) =>
  api.post<T>(endpoint, data, { headers });

export const postFormData = <T>(endpoint: string, data: FormData) =>
  api.post<T>(endpoint, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

export const patchData = <T>(endpoint: string, data?: any, headers?: any) =>
  api.patch<T>(endpoint, data, { headers });

export const putData = <T>(endpoint: string, data?: any, headers?: any) =>
  api.put<T>(endpoint, data, { headers });

export const deleteData = <T>(endpoint: string) => api.delete<T>(endpoint);

/** Returns the `data` part of the backend's { success, message, data }. */
export const unwrap = <T>(res: { data: ApiResponse<T> }) => res.data.data;

// ============================================================================
// 4. React Query client
// ============================================================================

onlineManager.setEventListener(setOnline => {
  return NetInfo.addEventListener(state => {
    setOnline(Boolean(state.isConnected));
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

// ============================================================================
// 5. Session
// ============================================================================

/**
 * Drops the local session (storage, redux, cached queries) and returns to Login.
 * Does not call the backend - see `logout` in profile/logoutApi.ts for that.
 */
export const clearSession = async (options: { navigate?: boolean } = {}) => {
  const { navigate = true } = options;
  try {
    await clearStoredSession();
  } catch {
    // storage failures must not keep the user logged in
  }
  store.dispatch(clearUser());
  queryClient.clear();

  if (navigate && navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'authStack', params: { screen: 'signIn' } }],
      }),
    );
  }
};

let isHandlingExpiry = false;

/** Called by the axios interceptor above on 401 for a logged-in session. */
export const handleSessionExpired = async () => {
  if (isHandlingExpiry || !store.getState().user.isAuthenticated) {
    return;
  }
  isHandlingExpiry = true;
  try {
    await clearSession();
  } finally {
    isHandlingExpiry = false;
  }
};

export default api;

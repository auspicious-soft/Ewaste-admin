import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  HydrateSessionPayload,
  SetCredentialsPayload,
  UserProfile,
  UserRole,
} from '../Redux/userSlice';
import STORAGE_KEYS from './Constants';

export const getLocalStorageData = async (key: string) => {
  const value = await AsyncStorage.getItem(key);
  if (!value) return null; // Return null if no value exists
  try {
    return JSON.parse(value); // Try to parse as JSON
  } catch {
    console.warn(
      `Could not parse "${key}" as JSON, returning raw value:`,
      value,
    );
    return value; // Return the raw string if parsing fails
  }
};

export const storeLocalStorageData = async (key: string, value: any) => {
  await AsyncStorage.setItem(key, JSON.stringify(value)); // Always store as JSON string
};

export const deleteLocalStorageData = async (key: string) => {
  await AsyncStorage.removeItem(key); // Always store as JSON string
};

export const loadStoredSession = async (): Promise<HydrateSessionPayload> => {
  const [token, storedUser, storedRole] = await Promise.all([
    getLocalStorageData(STORAGE_KEYS.token),
    getLocalStorageData(STORAGE_KEYS.user),
    getLocalStorageData(STORAGE_KEYS.role),
  ]);

  const role: UserRole =
    storedRole === 'collector' || storedUser?.role === 'collector'
      ? 'collector'
      : 'user';

  return {
    accessToken: typeof token === 'string' && token ? token : null,
    user:
      storedUser && typeof storedUser === 'object'
        ? (storedUser as UserProfile)
        : null,
    role,
  };
};

export const saveStoredCredentials = async (
  payload: SetCredentialsPayload,
): Promise<void> => {
  const resolvedRole: UserRole = payload.role ?? payload.user?.role ?? 'user';

  const tasks: Promise<void>[] = [
    storeLocalStorageData(STORAGE_KEYS.token, payload.accessToken),
    storeLocalStorageData(STORAGE_KEYS.role, resolvedRole),
  ];

  if (payload.user !== undefined) {
    if (payload.user) {
      tasks.push(storeLocalStorageData(STORAGE_KEYS.user, payload.user));
    } else {
      tasks.push(deleteLocalStorageData(STORAGE_KEYS.user));
    }
  }

  await Promise.all(tasks);
};

export const saveStoredUser = async (user: UserProfile): Promise<void> => {
  await storeLocalStorageData(STORAGE_KEYS.user, user);
};

export const clearStoredSession = async (): Promise<void> => {
  await Promise.all([
    deleteLocalStorageData(STORAGE_KEYS.token),
    deleteLocalStorageData(STORAGE_KEYS.user),
    deleteLocalStorageData(STORAGE_KEYS.role),
  ]);
};

/** Website: the saved session read synchronously from localStorage (before the first render). */
export const readStoredSessionSync = (): HydrateSessionPayload => {
  const read = (key: string) => {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  };
  const token = read(STORAGE_KEYS.token);
  const storedUser = read(STORAGE_KEYS.user);
  const storedRole = read(STORAGE_KEYS.role);
  const role: UserRole =
    storedRole === 'collector' || storedUser?.role === 'collector'
      ? 'collector'
      : 'user';
  return {
    accessToken: typeof token === 'string' && token ? token : null,
    user: storedUser && typeof storedUser === 'object' ? (storedUser as UserProfile) : null,
    role,
  };
};

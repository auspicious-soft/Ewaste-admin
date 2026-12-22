/** Replaces react-native-dotenv's `@env` module with Vite env variables. */
export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'http://localhost:8000/api/';
export const PUBLISHABLE_KEY = '';

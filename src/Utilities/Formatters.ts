/**
 * General formatting helpers used all over the app (dates, slots, images, names, errors).
 * Nothing here calls the backend.
 */
import { API_BASE_URL } from '@env';

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

export const normalizeApiBaseUrl = (raw?: string | null): string => {
  if (!raw) {
    return '';
  }
  let url = raw
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();
  if (!url) {
    return '';
  }
  if (/^http:\/\/[^/]*ngrok/i.test(url)) {
    url = url.replace(/^http:\/\//i, 'https://');
  }
  url = url.replace(/\/+$/, '');
  // If user pasted only the ngrok origin (e.g. https://xxxx.ngrok-free.dev), append /api
  if (/^https?:\/\/[^/]+$/i.test(url)) {
    url = `${url}/api`;
  }
  return `${url}/`;
};

const API_ORIGIN = normalizeApiBaseUrl(API_BASE_URL).replace(/\/api\/?$/, '');

/** Backend stores uploads as "/uploads/<file>"; resolve them against the API host. */
export const resolveImageUrl = (path?: string | null): string | null => {
  if (!path) {
    return null;
  }
  if (/^(https?:|blob:|file:|content:|ph:|data:)/i.test(path)) {
    return path;
  }
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const isLocalFileUri = (uri?: string | null) =>
  !!uri && /^(blob:|data:|file:|content:|ph:|assets-library:)/i.test(uri);

// ---------------------------------------------------------------------------
// Dates & slots (the service runs in India: always render in IST)
// ---------------------------------------------------------------------------

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** A Date whose UTC getters return IST wall-clock values. */
const toIst = (value: string | number | Date) =>
  new Date(new Date(value).getTime() + IST_OFFSET_MS);

const pad = (n: number) => String(n).padStart(2, '0');

/** "yyyy-MM-dd" of a day in IST, `offsetDays` from today. */
export const istDateKey = (offsetDays = 0) => {
  const d = toIst(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(
    d.getUTCDate(),
  )}`;
};

const dateKeyOf = (value: string | Date) => {
  const d = toIst(value);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(
    d.getUTCDate(),
  )}`;
};

/** "Sat, 14 Nov" */
export const formatShortDate = (value: string | Date) => {
  const d = toIst(value);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

/** "16 Nov 2026" */
export const formatLongDate = (value?: string | Date | null) => {
  if (!value) {
    return '';
  }
  const d = toIst(value);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** "November 2026" */
export const formatMonthYear = (value: string | Date) => {
  const d = toIst(value);
  return `${FULL_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** "02:30 PM" */
export const formatTime = (value: string | Date) => {
  const d = toIst(value);
  const h = d.getUTCHours();
  return `${pad(h % 12 || 12)}:${pad(d.getUTCMinutes())} ${
    h >= 12 ? 'PM' : 'AM'
  }`;
};

/** "Today" / "Tomorrow" / "Sat, 14 Nov" */
export const formatDayLabel = (value: string | Date) => {
  const key = dateKeyOf(value);
  if (key === istDateKey(0)) {
    return 'Today';
  }
  if (key === istDateKey(1)) {
    return 'Tomorrow';
  }
  return formatShortDate(value);
};

export const isToday = (value: string | Date) =>
  dateKeyOf(value) === istDateKey(0);

/** "08AM-10AM" -> "8 AM - 10 AM" */
export const formatSlotLabel = (slot?: string | null) => {
  if (!slot) {
    return '';
  }
  const match = /^(\d{1,2})(AM|PM)-(\d{1,2})(AM|PM)$/i.exec(slot.trim());
  if (!match) {
    return slot;
  }
  return `${Number(match[1])} ${match[2].toUpperCase()} - ${Number(
    match[3],
  )} ${match[4].toUpperCase()}`;
};

/** Start hour (0-23) of a backend slot, e.g. "02PM-04PM" -> 14 */
export const slotStartHour = (slot: string) => {
  const match = /^(\d{1,2})(AM|PM)/i.exec(slot.trim());
  if (!match) {
    return 0;
  }
  const h = Number(match[1]) % 12;
  return match[2].toUpperCase() === 'PM' ? h + 12 : h;
};

/** Is a slot on `dateKey` already in the past (IST)? */
export const isSlotInPast = (dateKey: string, slot: string) => {
  if (dateKey !== istDateKey(0)) {
    return false;
  }
  const nowIst = toIst(Date.now());
  return slotStartHour(slot) <= nowIst.getUTCHours();
};

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

interface Person {
  firstName?: string | null;
  lastName?: string | null;
  countryCode?: string;
  phoneNumber?: number;
}

export const formatPersonName = (person?: Person | null) =>
  person ? `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim() : '';

export const formatPhone = (person?: Person | null) =>
  person?.phoneNumber
    ? `${person.countryCode || '+91'} ${person.phoneNumber}`
    : '';

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

/** Backend fields that may be either a populated object or just its id. */
export const asObject = <T>(value: T | string | null | undefined): T | null =>
  value && typeof value === 'object' ? value : null;

export const getErrorMessage = (
  error: any,
  fallback = 'Something went wrong',
) => (typeof error?.message === 'string' && error.message) || fallback;

/** Formats an order/request ID with a single leading `#` (e.g. `#EW-00005`). */
export const formatOrderId = (id?: string | null) => {
  const cleaned = (id ?? '').trim().replace(/^#+/, '');
  return cleaned ? `#${cleaned}` : '';
};

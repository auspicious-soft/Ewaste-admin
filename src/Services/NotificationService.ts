import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { store } from '../Redux/store';
import type { UserRole } from '../Redux/userSlice';
import {
  asObject,
  formatLongDate,
  formatOrderId,
  formatPersonName,
  isToday,
} from '../Utilities/Formatters';
import { loadStoredSession } from '../Utilities/Storage';
import {
  type ApiOrder,
  type ApiPublicUser,
  formatOrderSchedule,
  getItemsHeadline,
  getTotalItems,
  pluralItems,
} from './Apis/orders/types';

export type NotificationType =
  | 'payment_received'
  | 'request_accepted'
  | 'pickup_scheduled'
  | 'pickup_completed'
  | 'general';

export type NotificationEventKey =
  | 'BOOKED'
  | 'ASSIGNED'
  | 'REMINDER'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'GENERAL';

export interface NotificationItem {
  id: string;
  orderId?: string;
  bookingId?: string;
  type: NotificationType;
  pushType?: string;
  eventKey?: NotificationEventKey;
  title: string;
  message: string;
  date: string;
  timestamp: number;
  isRead: boolean;
  section: 'new' | 'earlier';
  source?: 'push' | 'order';
  role?: UserRole;
}

const STORAGE_KEY_PREFIX = '@revolt_notifications_v2';
const RECENT_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_STORED_NOTIFICATIONS = 100;

const storageKeyFor = (role: UserRole, userId?: string | null) =>
  `${STORAGE_KEY_PREFIX}_${role}_${userId || 'anon'}`;

export const getNotificationSection = (
  item: Pick<NotificationItem, 'isRead' | 'timestamp'>,
): 'new' | 'earlier' => {
  if (!item.isRead) {
    return 'new';
  }
  if (item.timestamp && isToday(new Date(item.timestamp))) {
    return 'new';
  }
  return 'earlier';
};

const normalizeItem = (
  item: Omit<NotificationItem, 'section'> & { section?: 'new' | 'earlier' },
): NotificationItem => {
  const timestamp =
    typeof item.timestamp === 'number' && Number.isFinite(item.timestamp)
      ? item.timestamp
      : Date.now();
  return {
    ...item,
    timestamp,
    section: getNotificationSection({ isRead: item.isRead, timestamp }),
  };
};

const sortNotifications = (items: NotificationItem[]): NotificationItem[] =>
  [...items]
    .map(normalizeItem)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_STORED_NOTIFICATIONS);

let currentNotifications: NotificationItem[] = [];
let activeStorageKey: string | null = null;
const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach(cb => cb());
};

// Serialize async reads/writes so concurrent foreground/background/API updates never race
let pendingOp: Promise<void> = Promise.resolve();
const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
  const result = pendingOp.then(fn, fn);
  pendingOp = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
};

const resolveStorageKey = async (): Promise<{
  key: string | null;
  role: UserRole;
}> => {
  const state = store.getState().user;
  if (state.isAuthenticated) {
    return {
      key: storageKeyFor(state.role, state.user?.id),
      role: state.role,
    };
  }

  // Background FCM handler can run before Redux hydrates from AsyncStorage
  try {
    const session = await loadStoredSession();
    if (session.accessToken) {
      return {
        key: storageKeyFor(session.role, session.user?.id),
        role: session.role,
      };
    }
  } catch {
    // ignore storage read error
  }

  return { key: null, role: state.role };
};

const readStoredNotifications = async (
  key: string,
): Promise<NotificationItem[]> => {
  try {
    const saved = await AsyncStorage.getItem(key);
    if (!saved) {
      return [];
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return sortNotifications(parsed);
  } catch {
    return [];
  }
};

const ensureLoadedForCurrentAccount = async (): Promise<{
  key: string | null;
  role: UserRole;
}> => {
  const { key, role } = await resolveStorageKey();
  if (!key) {
    if (activeStorageKey !== null || currentNotifications.length > 0) {
      activeStorageKey = null;
      currentNotifications = [];
      notifyListeners();
    }
    return { key: null, role };
  }

  if (key !== activeStorageKey) {
    activeStorageKey = key;
    currentNotifications = await readStoredNotifications(key);
    notifyListeners();
  }

  return { key, role };
};

const persistCurrent = (key: string | null) => {
  if (!key) {
    return;
  }
  AsyncStorage.setItem(key, JSON.stringify(currentNotifications)).catch(
    () => {},
  );
};

// Keep in-memory notifications aligned with login / logout / account switch
let lastAuthSignature = '';
const syncAccountState = () => {
  const { isAuthenticated, role, user } = store.getState().user;
  const signature = isAuthenticated ? `${role}:${user?.id ?? ''}` : 'logged_out';
  if (signature === lastAuthSignature) {
    return;
  }
  lastAuthSignature = signature;

  if (!isAuthenticated) {
    activeStorageKey = null;
    currentNotifications = [];
    notifyListeners();
    return;
  }

  enqueue(() => ensureLoadedForCurrentAccount()).catch(() => {});
};

store.subscribe(syncAccountState);
enqueue(() => ensureLoadedForCurrentAccount()).catch(() => {});

export const markNotificationAsRead = (id: string) => {
  let changed = false;
  currentNotifications = currentNotifications.map(item => {
    if (item.id === id && !item.isRead) {
      changed = true;
      return normalizeItem({ ...item, isRead: true });
    }
    return item;
  });

  if (changed) {
    persistCurrent(activeStorageKey);
    notifyListeners();
  }
};

export const markAllNotificationsAsRead = () => {
  let changed = false;
  currentNotifications = currentNotifications.map(item => {
    if (!item.isRead) {
      changed = true;
      return normalizeItem({ ...item, isRead: true });
    }
    return item;
  });

  if (changed) {
    persistCurrent(activeStorageKey);
    notifyListeners();
  }
};

/**
 * Adds a received push notification to the top of the list (as unread).
 * Uses the pickup's id as the item id, so tapping it opens that pickup and a newer
 * push about the same pickup replaces the older entry. Waits for the saved list to
 * load first, so it never overwrites it (it also runs from the background handler).
 */
export const addPushNotification = (
  item: Omit<NotificationItem, 'isRead' | 'section' | 'timestamp'> & {
    timestamp?: number;
  },
) =>
  enqueue(async () => {
    const { key, role } = await ensureLoadedForCurrentAccount();
    if (!key) {
      return;
    }

    const timestamp = item.timestamp || Date.now();
    const nextItem = normalizeItem({
      ...item,
      orderId: item.orderId ?? item.id,
      timestamp,
      isRead: false,
      section: 'new',
      source: 'push',
      role: item.role ?? role,
    });

    currentNotifications = sortNotifications([
      nextItem,
      ...currentNotifications.filter(
        existing =>
          existing.id !== nextItem.id &&
          (!nextItem.orderId || existing.orderId !== nextItem.orderId),
      ),
    ]);

    persistCurrent(key);
    notifyListeners();
  });

const parseTimestamp = (value?: string | null): number => {
  if (!value) {
    return 0;
  }
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
};

const buildOrderNotification = (
  order: ApiOrder,
  role: UserRole,
): Omit<NotificationItem, 'isRead' | 'section'> => {
  const bookingCode = formatOrderId(order.orderId);
  const totalItems = getTotalItems(order.items);
  const itemsText = pluralItems(totalItems);
  const scheduleText = formatOrderSchedule(order);
  const amount = order.amount ?? 0;
  const amountText = `₹${amount.toLocaleString('en-IN')}`;
  const paymentLabel = order.paymentMethod === 'CASH' ? 'Cash' : 'UPI';

  if (role === 'collector') {
    if (order.status === 'COMPLETED') {
      const dateSource = order.collectedAt || order.startTime;
      const date = formatLongDate(dateSource);
      return {
        id: order._id,
        orderId: order._id,
        bookingId: order.orderId,
        type: 'pickup_completed',
        eventKey: 'COMPLETED',
        title: 'Pickup Completed',
        message: `Collected ${itemsText} (${bookingCode}) • ${amountText} via ${paymentLabel}.`,
        date,
        timestamp:
          parseTimestamp(order.collectedAt) ||
          parseTimestamp(order.endTime) ||
          parseTimestamp(order.startTime) ||
          parseTimestamp(order.createdAt) ||
          Date.now(),
        source: 'order',
        role,
      };
    }

    if (order.status === 'CANCELLED') {
      const dateSource = order.cancelledAt || order.startTime;
      const reason = order.cancelReason ? ` (${order.cancelReason})` : '.';
      return {
        id: order._id,
        orderId: order._id,
        bookingId: order.orderId,
        type: 'general',
        eventKey: 'CANCELLED',
        title: 'Pickup Cancelled',
        message: `Pickup ${bookingCode} was cancelled${reason}`,
        date: formatLongDate(dateSource),
        timestamp:
          parseTimestamp(order.cancelledAt) ||
          parseTimestamp(order.createdAt) ||
          parseTimestamp(order.startTime) ||
          Date.now(),
        source: 'order',
        role,
      };
    }

    return {
      id: order._id,
      orderId: order._id,
      bookingId: order.orderId,
      type: 'request_accepted',
      eventKey: 'ASSIGNED',
      title: 'Pickup Assigned',
      message: `${getItemsHeadline(
        order.items,
      )} (${bookingCode}) scheduled for ${scheduleText}.`,
      date: formatLongDate(order.createdAt || order.startTime),
      timestamp:
        parseTimestamp(order.createdAt) ||
        parseTimestamp(order.startTime) ||
        Date.now(),
      source: 'order',
      role,
    };
  }

  // User role
  if (order.status === 'COMPLETED') {
    const dateSource = order.collectedAt || order.startTime;
    const date = formatLongDate(dateSource);
    const hasAmount = amount > 0;
    return {
      id: order._id,
      orderId: order._id,
      bookingId: order.orderId,
      type: hasAmount ? 'payment_received' : 'pickup_completed',
      eventKey: 'COMPLETED',
      title: hasAmount ? 'Payment received' : 'Pickup Completed',
      message: hasAmount
        ? `${amountText} received via ${paymentLabel} for ${itemsText} (${bookingCode}) collected on ${date}.`
        : `${itemsText} (${bookingCode}) collected on ${date}.`,
      date,
      timestamp:
        parseTimestamp(order.collectedAt) ||
        parseTimestamp(order.endTime) ||
        parseTimestamp(order.startTime) ||
        parseTimestamp(order.createdAt) ||
        Date.now(),
      source: 'order',
      role,
    };
  }

  if (order.status === 'CANCELLED') {
    const dateSource = order.cancelledAt || order.startTime;
    const reason = order.cancelReason ? `: ${order.cancelReason}` : '.';
    return {
      id: order._id,
      orderId: order._id,
      bookingId: order.orderId,
      type: 'general',
      eventKey: 'CANCELLED',
      title: 'Pickup Cancelled',
      message: `Pickup ${bookingCode} was cancelled${reason}`,
      date: formatLongDate(dateSource),
      timestamp:
        parseTimestamp(order.cancelledAt) ||
        parseTimestamp(order.createdAt) ||
        parseTimestamp(order.startTime) ||
        Date.now(),
      source: 'order',
      role,
    };
  }

  const collector = asObject<ApiPublicUser>(order.collectorId);
  if (collector) {
    const collectorName = formatPersonName(collector) || 'A collector';
    return {
      id: order._id,
      orderId: order._id,
      bookingId: order.orderId,
      type: 'request_accepted',
      eventKey: 'ASSIGNED',
      title: 'Request Accepted',
      message: `${collectorName} is assigned to your pickup ${bookingCode} (${scheduleText}).`,
      date: formatLongDate(order.createdAt || order.startTime),
      timestamp:
        parseTimestamp(order.createdAt) ||
        parseTimestamp(order.startTime) ||
        Date.now(),
      source: 'order',
      role,
    };
  }

  return {
    id: order._id,
    orderId: order._id,
    bookingId: order.orderId,
    type: 'pickup_scheduled',
    eventKey: 'BOOKED',
    title: 'Pickup Scheduled',
    message: `Your pickup ${bookingCode} for ${itemsText} is scheduled for ${scheduleText}.`,
    date: formatLongDate(order.createdAt || order.startTime),
    timestamp:
      parseTimestamp(order.createdAt) ||
      parseTimestamp(order.startTime) ||
      Date.now(),
    source: 'order',
    role,
  };
};

/**
 * Syncs dynamic notifications from live backend orders for the active role.
 * Upserts by orderId without overwriting matching FCM push notifications or
 * deleting notifications from orders outside a partial query slice.
 */
export const syncNotificationsFromOrders = (
  orders: ApiOrder[],
  role: UserRole,
) =>
  enqueue(async () => {
    if (!orders || orders.length === 0) {
      return;
    }

    const { key, role: activeRole } = await ensureLoadedForCurrentAccount();
    if (!key || activeRole !== role) {
      return;
    }

    const now = Date.now();
    const byOrderId = new Map<string, NotificationItem>();
    const standalone: NotificationItem[] = [];

    for (const item of currentNotifications) {
      const orderKey = item.orderId || item.id;
      if (orderKey) {
        byOrderId.set(orderKey, item);
      } else {
        standalone.push(item);
      }
    }

    let changed = false;

    for (const order of orders) {
      if (!order?._id) {
        continue;
      }

      const derived = buildOrderNotification(order, role);
      const existing = byOrderId.get(order._id);

      if (existing) {
        // Keep exact FCM push text & read state when the push matches this stage
        // (or is a reminder for a still-pending pickup)
        if (
          existing.source === 'push' &&
          (existing.eventKey === derived.eventKey ||
            (existing.eventKey === 'REMINDER' && order.status === 'PENDING'))
        ) {
          if (
            existing.orderId !== order._id ||
            existing.bookingId !== order.orderId
          ) {
            byOrderId.set(
              order._id,
              normalizeItem({
                ...existing,
                orderId: order._id,
                bookingId: order.orderId,
              }),
            );
            changed = true;
          }
          continue;
        }

        if (existing.eventKey === derived.eventKey) {
          if (
            existing.title !== derived.title ||
            existing.message !== derived.message ||
            existing.date !== derived.date ||
            existing.type !== derived.type
          ) {
            byOrderId.set(
              order._id,
              normalizeItem({
                ...existing,
                ...derived,
                isRead: existing.isRead,
                timestamp: existing.timestamp,
                source: existing.source ?? 'order',
              }),
            );
            changed = true;
          }
          continue;
        }

        // Order moved to a new stage -> surface as a fresh unread notification
        byOrderId.set(
          order._id,
          normalizeItem({
            ...derived,
            timestamp: Math.max(derived.timestamp, now),
            isRead: false,
          }),
        );
        changed = true;
        continue;
      }

      // First time observing this order: recent activity (<24h) starts unread
      const isRecent = now - derived.timestamp < RECENT_WINDOW_MS;
      byOrderId.set(
        order._id,
        normalizeItem({
          ...derived,
          isRead: !isRecent,
        }),
      );
      changed = true;
    }

    if (!changed) {
      return;
    }

    currentNotifications = sortNotifications([
      ...standalone,
      ...Array.from(byOrderId.values()),
    ]);
    persistCurrent(key);
    notifyListeners();
  });

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    sortNotifications(currentNotifications),
  );

  const update = useCallback(() => {
    setNotifications(sortNotifications(currentNotifications));
  }, []);

  useEffect(() => {
    listeners.add(update);
    enqueue(() => ensureLoadedForCurrentAccount()).catch(() => {});
    update();
    return () => {
      listeners.delete(update);
    };
  }, [update]);

  const hasUnread = notifications.some(item => !item.isRead);

  return {
    notifications,
    hasUnread,
    markAsRead: markNotificationAsRead,
    markAllAsRead: markAllNotificationsAsRead,
  };
};

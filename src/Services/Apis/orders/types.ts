import ICONS from '../../../Assets/Icons';
import type { PickupCardData } from '../../../Components/PickupCard';
import { useAppSelector } from '../../../Redux/store';
import {
  asObject,
  formatDayLabel,
  formatLongDate,
  formatMonthYear,
  formatPersonName,
  formatSlotLabel,
  resolveImageUrl,
} from '../../../Utilities/Formatters';
import type { ApiAddress } from '../address/types';
import { queryClient } from '../api';
import { refreshProfile } from '../profile/types';

// ============================================================================
// Backend Shapes
// ============================================================================

export type ApiCategory =
  | 'SMARTPHONES'
  | 'LAPTOPS'
  | 'TV_MONITOR'
  | 'APPLIANCES'
  | 'BATTERIES'
  | 'OTHERS';

export type ApiPaymentMethod = 'CASH' | 'UPI';

export type ApiOrderStatus = 'PENDING' | 'CANCELLED' | 'COMPLETED';

/** A user populated inside an order (customer or collector). */
export interface ApiPublicUser {
  _id: string;
  firstName?: string | null;
  lastName?: string | null;
  image?: string | null;
  countryCode?: string;
  phoneNumber?: number;
}

export interface ApiOrderItem {
  category: ApiCategory;
  quantity: number;
  images: string[];
}

export interface ApiOrder {
  _id: string;
  orderId: string;
  userId: ApiPublicUser | string;
  collectorId: ApiPublicUser | string | null;
  addressId: ApiAddress | string | null;
  items: ApiOrderItem[];
  date: string;
  startTime: string;
  endTime: string;
  slot: string;
  paymentMethod: ApiPaymentMethod;
  amount: number;
  paymentConfirmed: boolean;
  status: ApiOrderStatus;
  cancelReason?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
  collectedAt?: string | null;
  createdAt?: string;
  /** user endpoints only */
  canCancel?: boolean;
  /** collector endpoints only: collector -> pickup address, in km */
  distanceKm?: number | null;
}

// ============================================================================
// Screen Shapes
// ============================================================================

export interface CategoryMeta {
  /** id used by the app (CreatePickup, Home cards) */
  id: string;
  apiValue: ApiCategory;
  title: string;
  Icon: any;
}

export interface OrderItemRow {
  id: string;
  categoryId: string;
  name: string;
  detail: string;
  quantity: number;
  Icon: any;
  images: string[];
}

export interface ActivePickupItem {
  id: string;
  orderId: string;
  displayId: string;
  status: string;
  timeSlot: string;
  details: string;
  progressStep: number;
  canCancel: boolean;
  collector: {
    name: string;
    pickupsCount: string;
    avatar: string | null;
    phone: string;
  } | null;
}

export interface CancelledPickupItem {
  id: string;
  displayId: string;
  status: 'Cancelled';
  date: string;
  details: string;
  reason?: string;
}

// ============================================================================
// Constants
// ============================================================================

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: 'smartphones',
    apiValue: 'SMARTPHONES',
    title: 'Smart Phones',
    Icon: ICONS.smartphone,
  },
  { id: 'laptops', apiValue: 'LAPTOPS', title: 'Laptops', Icon: ICONS.laptops },
  {
    id: 'monitors',
    apiValue: 'TV_MONITOR',
    title: 'TV & Monitors',
    Icon: ICONS.monitor,
  },
  {
    id: 'appliances',
    apiValue: 'APPLIANCES',
    title: 'Appliances',
    Icon: ICONS.appliances,
  },
  {
    id: 'batteries',
    apiValue: 'BATTERIES',
    title: 'Batteries',
    Icon: ICONS.batteries,
  },
  { id: 'others', apiValue: 'OTHERS', title: 'Others', Icon: ICONS.cartbag },
];

/** Matches the backend list; used until meta-data has loaded. */
export const DEFAULT_SLOTS = [
  '08AM-10AM',
  '10AM-12PM',
  '12PM-02PM',
  '02PM-04PM',
  '04PM-06PM',
  '06PM-08PM',
];

// ============================================================================
// Converters
// ============================================================================

export const categoryIdToApi = (id: string): ApiCategory =>
  CATEGORY_META.find(c => c.id === id)?.apiValue ?? 'OTHERS';

export const getCategoryMeta = (apiValue: string): CategoryMeta =>
  CATEGORY_META.find(c => c.apiValue === apiValue) ??
  CATEGORY_META[CATEGORY_META.length - 1];

export const getTotalItems = (items: ApiOrderItem[] = []) =>
  items.reduce((sum, item) => sum + (item.quantity || 0), 0);

export const pluralItems = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

export const toItemRows = (items: ApiOrderItem[] = []): OrderItemRow[] =>
  items.map((item, index) => {
    const meta = getCategoryMeta(item.category);
    return {
      id: `${item.category}-${index}`,
      categoryId: meta.id,
      name: meta.title,
      detail: pluralItems(item.quantity),
      quantity: item.quantity,
      Icon: meta.Icon,
      images: (item.images ?? [])
        .map(resolveImageUrl)
        .filter(Boolean) as string[],
    };
  });

/** "Laptops, TV & Monitors" */
export const getItemsSummary = (items: ApiOrderItem[] = []) =>
  Array.from(new Set(items.map(i => getCategoryMeta(i.category).title))).join(
    ', ',
  );

/** "Smart Phones • 1 item" / "Smart Phones +1 more • 3 items" */
export const getItemsHeadline = (items: ApiOrderItem[] = []) => {
  const titles = Array.from(
    new Set(items.map(i => getCategoryMeta(i.category).title)),
  );
  const first = titles[0] ?? 'E-Waste';
  const more = titles.length > 1 ? ` +${titles.length - 1} more` : '';
  return `${first}${more} • ${pluralItems(getTotalItems(items))}`;
};

/** "Today • 8 AM - 10 AM" */
export const formatOrderSchedule = (
  order: Pick<ApiOrder, 'startTime' | 'slot'>,
) => `${formatDayLabel(order.startTime)} • ${formatSlotLabel(order.slot)}`;

export const formatPaymentMode = (order: ApiOrder) => {
  if (order.status === 'CANCELLED') {
    return 'No Payment';
  }
  if (order.status !== 'COMPLETED') {
    return 'Pay at pickup';
  }
  return `Via ${order.paymentMethod === 'CASH' ? 'Cash' : 'UPI'}`;
};

/** Booked (1) -> Collector assigned (2) -> Pickup & Paid (3) */
export const getProgressStep = (order: ApiOrder) => {
  if (order.status === 'COMPLETED') {
    return 3;
  }
  return asObject<ApiPublicUser>(order.collectorId) ? 2 : 1;
};

export const toPickupCardData = (order: ApiOrder): PickupCardData => ({
  id: order._id,
  itemsCount: getTotalItems(order.items),
  itemsSummary: getItemsSummary(order.items),
  date: formatLongDate(order.collectedAt || order.startTime),
  amount: order.amount ?? 0,
  paymentMode: formatPaymentMode(order),
});

export const toActivePickup = (order: ApiOrder): ActivePickupItem => {
  const collector = asObject<ApiPublicUser>(order.collectorId);
  return {
    id: order._id,
    orderId: order.orderId,
    displayId: `ID: ${order.orderId}`,
    status: collector ? 'Collector Assigned' : 'Finding a collector',
    timeSlot: formatOrderSchedule(order),
    details: getItemsHeadline(order.items),
    progressStep: getProgressStep(order),
    canCancel: !!order.canCancel,
    collector: collector
      ? {
          name: formatPersonName(collector) || 'Collector',
          pickupsCount: 'Assigned Collector',
          avatar: resolveImageUrl(collector.image),
          phone: collector.phoneNumber
            ? `${collector.countryCode || '+91'}${collector.phoneNumber}`
            : '',
        }
      : null,
  };
};

export const toCancelledPickup = (order: ApiOrder): CancelledPickupItem => ({
  id: order._id,
  displayId: `ID: ${order.orderId}`,
  status: 'Cancelled',
  date: `${formatLongDate(order.startTime)}, ${formatSlotLabel(order.slot)}`,
  details: getItemsHeadline(order.items),
  reason: order.cancelReason || 'Pickup cancelled',
});

/** Group cards by month ("November 2026"), newest first - for History screens. */
export const groupOrdersByMonth = (orders: ApiOrder[]) => {
  const sections: { month: string; items: PickupCardData[] }[] = [];
  orders.forEach(order => {
    const month = formatMonthYear(order.collectedAt || order.startTime);
    let section = sections.find(s => s.month === month);
    if (!section) {
      section = { month, items: [] };
      sections.push(section);
    }
    section.items.push(toPickupCardData(order));
  });
  return sections;
};

// ============================================================================
// React Query Cache Helpers
// ============================================================================

/** React Query cache keys of orders. */
export const orderKeys = {
  metaData: ['metaData'],
  all: ['userOrders'],
  list: (filter: string) => ['userOrders', 'list', filter],
  detail: (id: string) => ['userOrders', 'detail', id],
};

export const useIsUser = () => {
  const role = useAppSelector(state => state.user.role);
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  return isAuthenticated && role === 'user';
};

export const invalidateOrders = () => {
  queryClient.invalidateQueries({ queryKey: orderKeys.all });
  refreshProfile();
};

/** Re-fetches the user's orders and profile (e.g. when a push says an order changed). */
export const refreshUserOrders = invalidateOrders;

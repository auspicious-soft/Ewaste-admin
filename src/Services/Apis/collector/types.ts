import { useAppSelector } from '../../../Redux/store';
import {
  asObject,
  formatPersonName,
  formatPhone,
  formatShortDate,
  formatSlotLabel,
  isToday,
  resolveImageUrl,
} from '../../../Utilities/Formatters';
import { type ApiAddress, formatAddressLine } from '../address/types';
import {
  type ApiOrder,
  type ApiPublicUser,
  formatOrderSchedule,
  formatPaymentMode,
  getCategoryMeta,
  getTotalItems,
  type OrderItemRow,
  pluralItems,
  toItemRows,
} from '../orders/types';

/** A pickup as the collector screens use it. */
export interface PickupRequestItem {
  id: string;
  requestId: string;
  badge: string;
  category: string;
  itemCount: string;
  condition?: string;
  address: string;
  fullAddress?: string;
  distance: string;
  dateTime: string;
  timeSlot?: string;
  images: any[];
  customerName?: string;
  customerPhone?: string;
  latitude: number;
  longitude: number;
  status: 'pending' | 'accepted' | 'completed' | 'declined' | 'cancelled';
  acceptedAt?: string;
  /** Backend-backed fields */
  items?: OrderItemRow[];
  instructions?: string;
  amount?: number;
  paymentMode?: string;
  totalItems?: number;
}

/** Collector view of an order */
export const toPickupRequestItem = (order: ApiOrder): PickupRequestItem => {
  const customer = asObject<ApiPublicUser>(order.userId);
  const address = asObject<ApiAddress>(order.addressId);
  const totalItems = getTotalItems(order.items);
  const titles = Array.from(
    new Set(order.items.map(i => getCategoryMeta(i.category).title)),
  );
  const status: PickupRequestItem['status'] =
    order.status === 'COMPLETED'
      ? 'completed'
      : order.status === 'CANCELLED'
      ? 'cancelled'
      : 'accepted';

  return {
    id: order._id,
    requestId: order.orderId,
    badge:
      order.status === 'COMPLETED'
        ? 'Completed'
        : order.status === 'CANCELLED'
        ? 'Cancelled'
        : isToday(order.startTime)
        ? 'Today'
        : 'Scheduled',
    category: `${titles[0] ?? 'E-Waste'}${
      titles.length > 1 ? ` +${titles.length - 1} more` : ''
    }`,
    itemCount: pluralItems(totalItems),
    totalItems,
    address: address
      ? [address.area, address.city].filter(Boolean).join(', ')
      : '',
    fullAddress: address
      ? `${address.addressLabel} - ${formatAddressLine(address)}`
      : '',
    distance:
      typeof order.distanceKm === 'number' ? `${order.distanceKm} km` : '-- km',
    dateTime: formatOrderSchedule(order),
    timeSlot: `${formatShortDate(order.startTime)} • ${formatSlotLabel(
      order.slot,
    )}`,
    images: order.items
      .flatMap(item => item.images ?? [])
      .map(resolveImageUrl)
      .filter(Boolean) as string[],
    customerName: formatPersonName(customer) || 'Customer',
    customerPhone: formatPhone(customer),
    latitude: address?.lat ?? 0,
    longitude: address?.lng ?? 0,
    status,
    items: toItemRows(order.items),
    instructions: address?.instructions ?? '',
    amount: order.amount ?? 0,
    paymentMode: formatPaymentMode(order),
  };
};

/** React Query cache keys of collector data. */
export const collectorKeys = {
  all: ['collector'],
  dashboard: ['collector', 'dashboard'],
  pickups: (filter: string) => ['collector', 'pickups', filter],
  pickup: (id: string) => ['collector', 'pickup', id],
};

export const useIsCollector = () => {
  const role = useAppSelector(state => state.user.role);
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  return isAuthenticated && role === 'collector';
};

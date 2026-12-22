import { queryClient } from '../api';

/** Address as returned by the backend. */
export interface ApiAddress {
  _id: string;
  addressLabel: string;
  houseNumber: string;
  area: string;
  state: string;
  city: string;
  pinCode: number;
  lat?: number;
  lng?: number;
  isPrimary: boolean;
  instructions?: string;
}

/** Address as the screens use it. */
export interface AddressItem {
  id: string;
  label: string;
  address: string;
  houseNo?: string;
  sector?: string;
  state?: string;
  city?: string;
  pinCode?: string;
  location?: string;
  instructions?: string;
  latitude?: number;
  longitude?: number;
  isSelected?: boolean;
}

export const formatAddressLine = (address?: ApiAddress | null) =>
  address
    ? `${[address.houseNumber, address.area, address.city, address.state]
        .filter(Boolean)
        .join(', ')}${address.pinCode ? ` - ${address.pinCode}` : ''}`
    : '';

/** backend address -> AddressItem */
export const toAddressItem = (address: ApiAddress): AddressItem => ({
  id: address._id,
  label: address.addressLabel,
  address: formatAddressLine(address),
  houseNo: address.houseNumber,
  sector: address.area,
  state: address.state,
  city: address.city,
  pinCode: address.pinCode != null ? String(address.pinCode) : '',
  location: [address.area, address.city].filter(Boolean).join(', '),
  instructions: address.instructions ?? '',
  latitude: address.lat,
  longitude: address.lng,
  isSelected: !!address.isPrimary,
});

/** AddressItem (form) -> backend payload */
export const toAddressPayload = (item: Partial<AddressItem>) => ({
  addressLabel: item.label,
  houseNumber: item.houseNo,
  area: item.sector,
  state: item.state,
  city: item.city,
  pinCode: item.pinCode,
  lat: item.latitude,
  lng: item.longitude,
  instructions: item.instructions ?? '',
  isPrimary: item.isSelected,
});

/** React Query cache key of the address list. */
export const ADDRESSES_KEY = ['addresses'];

export const invalidateAddresses = () =>
  queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });

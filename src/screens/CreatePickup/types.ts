export type WasteCategory = {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
};

export type ItemCondition = 'Working' | 'Damaged' | 'Dead';

export type WasteItemData = {
  id: string;
  categoryId: string;
  title: string;
  subtitle: string;
  quantity: number;
  photoUri?: string | null;
  photos?: string[];
};

export type PickupAddress = {
  id: string;
  label: string;
  address: string;
};

export type PickupDateItem = {
  id: string;
  day: string;
  date: string;
};

export type PickupDetailsData = {
  address: PickupAddress;
  /** Display label, e.g. "Sat, 14 Nov" */
  date: string;
  /** yyyy-MM-dd (IST) sent to the backend */
  dateValue: string;
  /** Display label, e.g. "8 AM - 10 AM" */
  timeSlot: string;
  /** Backend slot value, e.g. "08AM-10AM" */
  slot: string;
  instructions?: string;
};

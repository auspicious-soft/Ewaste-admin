import React, { FC, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { AddressModal } from '../../Components/Modals';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { gridItemWidth } from '../../Utilities/Responsive';
import { useMetaData } from '../../Services/Apis/orders/getMetaDataApi';
import { DEFAULT_SLOTS } from '../../Services/Apis/orders/types';

import {
  formatShortDate,
  formatSlotLabel,
  istDateKey,
  isSlotInPast,
} from '../../Utilities/Formatters';

import { PickupAddress, PickupDateItem } from './types';

const BOOKABLE_DAYS = 4;

/** Today + the next days, in IST. `id` is the yyyy-MM-dd sent to the backend. */
export const getBookableDates = (): (PickupDateItem & { label: string })[] =>
  Array.from({ length: BOOKABLE_DAYS }, (_, index) => {
    const key = istDateKey(index);
    // noon IST of that day, so the label never slips a day
    const label = formatShortDate(new Date(`${key}T06:30:00.000Z`));
    const [weekday, dayMonth] = label.split(', ');
    return {
      id: key,
      day: index === 0 ? 'Today' : weekday,
      date: dayMonth,
      label,
    };
  });

const TIME_SLOT_GAP = horizontalScale(10);
// Three slots per row, whatever the width of the page (CSS calc on the web)
const TIME_SLOT_WIDTH = gridItemWidth(3, TIME_SLOT_GAP);

type Step2PickupDetailsProps = {
  selectedAddress: PickupAddress;
  /** yyyy-MM-dd */
  selectedDate: string;
  onSelectDate: (dateValue: string, label: string) => void;
  /** backend slot, e.g. '08AM-10AM' */
  selectedTimeSlot: string;
  onSelectTimeSlot: (slot: string, label: string) => void;
  onAddNewAddress?: () => void;
};

const Step2PickupDetails: FC<Step2PickupDetailsProps> = ({
  selectedAddress,
  selectedDate,
  onSelectDate,
  selectedTimeSlot,
  onSelectTimeSlot,
  onAddNewAddress,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const metaQuery = useMetaData();
  const DATES = getBookableDates();
  const TIME_SLOTS = metaQuery.data?.slots?.length
    ? metaQuery.data.slots
    : DEFAULT_SLOTS;
  const hasAddress = !!selectedAddress.id;

  const handleAddNewAddress = () => {
    if (onAddNewAddress) {
      onAddNewAddress();
    } else {
      navigation.navigate('editAddress', { mode: 'add' });
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. Pickup Address Section Header */}
      <View style={styles.sectionHeader}>
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          PICKUP ADDRESS
        </CustomText>
      </View>

      {/* Selected Address Card */}
      <View style={styles.addressCard}>
        <View style={styles.addressLeft}>
          {/* Blue Radio Circle */}
          <View style={styles.radioOuter}>
            <View style={styles.radioInner} />
          </View>

          {/* Address Title & Subtitle */}
          <View style={styles.addressTextContainer}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={COLORS.primaryText}
            >
              {hasAddress ? selectedAddress.label : 'No address yet'}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={10}
              color={COLORS.secondaryText}
              style={styles.addressSubtext}
              numberOfLines={1}
            >
              {hasAddress
                ? selectedAddress.address
                : 'Add a pickup address to continue'}
            </CustomText>
          </View>
        </View>

        {/* Add / Change Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={8}
          style={styles.changeButton}
          onPress={
            hasAddress
              ? () => setAddressModalVisible(true)
              : handleAddNewAddress
          }
        >
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={11}
            color={COLORS.primaryBlue}
          >
            {hasAddress ? 'Change' : 'Add'}
          </CustomText>
        </TouchableOpacity>
      </View>

      {/* + Add New Address Pill Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.addAddressButton}
        onPress={handleAddNewAddress}
      >
        <CustomIcon
          Icon={ICONS.bluePlus}
          width={verticalScale(18)}
          height={verticalScale(18)}
        />
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={12}
          color={COLORS.primaryBlue}
        >
          Add New Address
        </CustomText>
      </TouchableOpacity>

      {/* 2. Pickup Date Section Header */}
      <View style={styles.sectionHeaderWithSpacing}>
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          PICKUP DATE
        </CustomText>
      </View>

      {/* Date Cards Row (4 cards) */}
      <View style={styles.datesRow}>
        {DATES.map(dateItem => {
          const isSelected = selectedDate === dateItem.id;

          return (
            <TouchableOpacity
              key={dateItem.id}
              activeOpacity={0.8}
              style={[
                styles.dateCard,
                isSelected ? styles.dateCardActive : styles.dateCardInactive,
              ]}
              onPress={() => onSelectDate(dateItem.id, dateItem.label)}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={10}
                color={isSelected ? COLORS.white : COLORS.darkblue}
              >
                {dateItem.day}
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={isSelected ? COLORS.white : COLORS.secondaryText}
                style={styles.dateSubtext}
              >
                {dateItem.date}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 3. Pickup Time Section Header */}
      <View style={styles.sectionHeaderWithSpacing}>
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          PICKUP TIME
        </CustomText>
      </View>

      {/* Time Slots Grid (3 cols x 2 rows) */}
      <View style={styles.timeSlotsGrid}>
        {TIME_SLOTS.map(slot => {
          const isSelected = selectedTimeSlot === slot;
          const isPast = isSlotInPast(selectedDate, slot);
          const label = formatSlotLabel(slot);

          return (
            <TouchableOpacity
              key={slot}
              activeOpacity={0.8}
              disabled={isPast}
              style={[
                styles.timeSlotPill,
                isSelected
                  ? styles.timeSlotPillActive
                  : styles.timeSlotPillInactive,
                isPast && styles.timeSlotPillPast,
              ]}
              onPress={() => onSelectTimeSlot(slot, label)}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={10}
                color={isSelected ? COLORS.white : COLORS.primaryText}
                numberOfLines={1}
                style={styles.timeSlotText}
              >
                {label}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Address Selection Modal / Bottom Sheet */}
      <AddressModal
        visible={addressModalVisible}
        onClose={() => setAddressModalVisible(false)}
        onAddNewAddress={() => {
          setAddressModalVisible(false);
          handleAddNewAddress();
        }}
      />
    </View>
  );
};

export default Step2PickupDetails;

const styles = StyleSheet.create({
  timeSlotPillPast: {
    opacity: 0.4,
  },
  container: {
    width: '100%',
    paddingBottom: verticalScale(20),
  },
  sectionHeader: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(6),
  },
  sectionHeaderWithSpacing: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(6),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(8),
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: horizontalScale(12),
    paddingRight: horizontalScale(8),
  },
  radioOuter: {
    width: verticalScale(20),
    height: verticalScale(20),
    borderRadius: verticalScale(10),
    borderWidth: verticalScale(4),
    borderColor: COLORS.primaryBlue,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: verticalScale(12),
    height: verticalScale(12),
    borderRadius: verticalScale(6),
    backgroundColor: COLORS.white,
  },
  addressTextContainer: {
    flex: 1,
  },
  addressSubtext: {
    marginTop: verticalScale(3),
  },
  changeButton: {
    paddingHorizontal: horizontalScale(4),
    paddingVertical: verticalScale(4),
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    borderRadius: verticalScale(20),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
    gap: horizontalScale(6),
    backgroundColor: COLORS.white,
  },
  datesRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  dateCard: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderRadius: verticalScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dateCardActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  dateCardInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.strokeBorder,
  },
  dateSubtext: {
    marginTop: verticalScale(3),
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: TIME_SLOT_GAP,
  },
  timeSlotPill: {
    width: TIME_SLOT_WIDTH,
    paddingVertical: verticalScale(10),
    borderRadius: verticalScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  timeSlotPillActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  timeSlotPillInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.strokeBorder,
  },
  timeSlotText: {
    textAlign: 'center',
  },
});

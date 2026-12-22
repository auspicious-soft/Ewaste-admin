import React, { FC } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { WASTE_CATEGORIES } from './Step1ChooseWaste';
import { PickupDetailsData, WasteItemData } from './types';

type Step3ReviewProps = {
  items: WasteItemData[];
  details: PickupDetailsData;
  onEditItems?: () => void;
  onEditDetails?: () => void;
};

const Step3Review: FC<Step3ReviewProps> = ({
  items,
  details,
  onEditItems,
  onEditDetails,
}) => {
  // Helper to get category icon for an item
  const getItemIcon = (categoryId: string) => {
    const category = WASTE_CATEGORIES.find(c => c.id === categoryId);
    return category?.icon || ICONS.smartphone;
  };

  // Format time slot (e.g., "9 AM- 12 PM" -> "9 AM – 12 PM" or "9 AM – 12 AM")
  const formatTimeSlot = (slot?: string) => {
    if (!slot) return '';
    return slot.replace(/\s*-\s*|\s*–\s*/g, ' – ');
  };

  const addressText = details.address?.label
    ? `${details.address.label} – ${details.address.address}`
    : details.address?.address || '';

  return (
    <View style={styles.container}>
      {/* 1. Header Title & Subtitle */}
      <View style={styles.titleSection}>
        <CustomText
          fontFamily="plusBold"
          fontSize={14}
          color={COLORS.black}
          style={styles.mainTitle}
        >
          Review your booking
        </CustomText>
        <CustomText
          fontFamily="plusRegular"
          fontSize={10}
          color={COLORS.secondaryText}
          style={styles.mainSubtitle}
        >
          Check your details once before booking.
        </CustomText>
      </View>

      {/* 2. Your Items Section */}
      <View style={styles.sectionHeader}>
        <CustomText
          fontFamily="plusBold"
          fontSize={10}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          YOUR ITEMS
        </CustomText>
        {onEditItems && (
          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={8}
            onPress={onEditItems}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={COLORS.primaryBlue}
            >
              Edit
            </CustomText>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        {items.map((item, index) => {
          const icon = getItemIcon(item.categoryId);
          return (
            <View
              key={item.id}
              style={[styles.itemRow, index > 0 && styles.itemRowBorder]}
            >
              <CustomIcon
                Icon={icon}
                width={verticalScale(32)}
                height={verticalScale(32)}
              />

              <View style={styles.itemDetails}>
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={12}
                  color={COLORS.primaryText}
                >
                  {item.title}
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={9}
                  color={COLORS.secondaryText}
                  style={styles.itemSubtitle}
                >
                  {`${item.quantity} ${
                    item.quantity === 1 ? 'item' : 'items'
                  }`}
                </CustomText>
              </View>
            </View>
          );
        })}
      </View>

      {/* 3. Pickup Details Section */}
      <View style={[styles.sectionHeader, styles.pickupSectionHeader]}>
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          PICKUP DETAILS
        </CustomText>
        {onEditDetails && (
          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={8}
            onPress={onEditDetails}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={COLORS.primaryBlue}
            >
              Edit
            </CustomText>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        {/* Address Block */}
        <View style={styles.detailBlock}>
          <CustomText
            fontFamily="plusRegular"
            fontSize={9}
            color={COLORS.secondaryText}
            style={styles.detailLabel}
          >
            Address
          </CustomText>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={12}
            color={COLORS.primaryText}
            style={styles.detailValue}
            numberOfLines={2}
          >
            {addressText}
          </CustomText>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Date & Time Block */}
        <View style={styles.detailBlock}>
          <CustomText
            fontFamily="plusRegular"
            fontSize={9}
            color={COLORS.secondaryText}
            style={styles.detailLabel}
          >
            Date & time
          </CustomText>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={12}
            color={COLORS.primaryText}
            style={styles.detailValue}
          >
            {`${details.date} • ${formatTimeSlot(
              details.timeSlot,
            )}`}
          </CustomText>
        </View>
      </View>

      {/* 4. Payment at Pickup Outlined Card */}
      <View style={styles.paymentCard}>
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={14}
          color={COLORS.primaryText}
        >
          Payment at pickup
        </CustomText>
        <CustomText
          fontFamily="plusRegular"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.paymentDescription}
        >
          Amount is decided by the collector after{'\n'}checking your items.
          Paid in cash or UPI.
        </CustomText>
      </View>
    </View>
  );
};

export default Step3Review;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingBottom: verticalScale(20),
  },
  titleSection: {
    marginTop: verticalScale(6),
    marginBottom: verticalScale(16),
    paddingHorizontal: horizontalScale(4),
  },
  mainTitle: {
    marginBottom: verticalScale(3),
  },
  mainSubtitle: {
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(6),
    paddingHorizontal: horizontalScale(4),
  },
  pickupSectionHeader: {
    marginTop: verticalScale(16),
    paddingHorizontal: horizontalScale(4),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderColor: COLORS.strokeBorder,
    marginTop: verticalScale(10),
    paddingTop: verticalScale(10),
  },
  itemIconBox: {
    width: verticalScale(40),
    height: verticalScale(40),
    borderRadius: verticalScale(10),
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: horizontalScale(12),
  },
  itemDetails: {
    flex: 1,
  },
  itemSubtitle: {
    marginTop: verticalScale(2),
  },
  detailBlock: {
    gap: verticalScale(3),
  },
  detailLabel: {
    letterSpacing: 1,
  },
  detailValue: {
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.strokeBorder,
    marginVertical: verticalScale(10),
  },
  paymentCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(8),
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    marginTop: verticalScale(18),
  },
  paymentDescription: {
    marginTop: verticalScale(6),
    lineHeight: 20,
  },
});

import React, { FC } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { cancelPickupOrder } from '../../Services/Apis/orders/cancelOrderApi';
import { useUserOrder } from '../../Services/Apis/orders/getUserOrderApi';
import {
  formatPaymentMode,
  getTotalItems,
  toActivePickup,
  toItemRows,
} from '../../Services/Apis/orders/types';

import {
  formatLongDate,
  formatSlotLabel,
  formatShortDate,
} from '../../Utilities/Formatters';
import {
  type ApiAddress,
  formatAddressLine,
} from '../../Services/Apis/address/types';

import RequestSentSuccess from '../CreatePickup/RequestSentSuccess';
import { PickupDetailsScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

const PickupDetails: FC<PickupDetailsScreenProps> = ({ navigation, route }) => {
  const pickupData = route.params?.pickupData;
  const orderQuery = useUserOrder(pickupData?.id);
  const order = orderQuery.data;

  if (!order) {
    return (
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={10}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <CustomIcon
              Icon={ICONS.backButton}
              width={verticalScale(32)}
              height={verticalScale(32)}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.stateContainer}>
          {orderQuery.isError || !pickupData?.id ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => orderQuery.refetch()}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.accentRed}
              >
                Could not load this pickup. Tap to retry.
              </CustomText>
            </TouchableOpacity>
          ) : (
            <ActivityIndicator color={COLORS.primaryBlue} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  // Still scheduled: show the live tracking view (with cancellation)
  if (order.status === 'PENDING') {
    const tracking = toActivePickup(order);
    const address =
      order.addressId && typeof order.addressId === 'object'
        ? (order.addressId as ApiAddress)
        : null;
    return (
      <RequestSentSuccess
        items={toItemRows(order.items).map(row => ({
          id: row.id,
          categoryId: row.categoryId,
          title: row.name,
          subtitle: row.detail,
          quantity: row.quantity,
          photos: row.images,
        }))}
        details={{
          address: {
            id: address?._id ?? '',
            label: address?.addressLabel ?? '',
            address: formatAddressLine(address),
          },
          date: formatShortDate(order.startTime),
          dateValue: '',
          timeSlot: formatSlotLabel(order.slot),
          slot: order.slot,
        }}
        requestId={order.orderId}
        status={tracking.collector ? 'confirmed' : 'waiting'}
        collector={tracking.collector}
        canCancel={tracking.canCancel}
        onBack={() => navigation.goBack()}
        onCancelPickup={() => cancelPickupOrder(order._id)}
      />
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const collectedItems = toItemRows(order.items);

  const amount = isCancelled ? 0 : order.amount ?? 0;
  const paymentMode = formatPaymentMode(order);
  const date = formatLongDate(order.collectedAt || order.startTime);
  const itemsCountText = `${String(getTotalItems(order.items)).padStart(
    2,
    '0',
  )} Items`;

  const detailsRows = [
    { label: 'Booking ID', value: order.orderId },
    { label: 'Date', value: date },
    {
      label: 'Payment method',
      value: isCancelled ? '—' : order.paymentMethod === 'CASH' ? 'Cash' : 'UPI',
    },
    { label: 'Number of items', value: itemsCountText },
    {
      label: 'Status',
      value: isCancelled ? 'Cancelled' : 'Completed',
      isCancelledStatus: isCancelled,
    },
    ...(isCancelled && order.cancelReason
      ? [{ label: 'Reason', value: order.cancelReason }]
      : []),
  ];

  const gradientColors = isCancelled
    ? [COLORS.linearDarkred, COLORS.accentRed]
    : [COLORS.gradientDarkBlue, COLORS.gradientRoyalBlue];

  const watermarkIcon = isCancelled ? ICONS.redLinearR : ICONS.LinearR;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={verticalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        <CustomText
          fontFamily="plusBold"
          fontSize={18}
          color={COLORS.primaryText}
          style={styles.headerTitle}
        >
          Pickup Details
        </CustomText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Banner Card */}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0.65, y: 0.5 }}
          end={{ x: 0.768, y: 1.7 }}
          style={styles.gradientContainer}
        >
          <View style={styles.bannerCard}>
            {/* Revolt Linear R Watermark Logo */}
            <View style={styles.watermarkContainer} pointerEvents="none">
              <CustomIcon
                Icon={watermarkIcon}
                width={horizontalScale(84)}
                height={verticalScale(76)}
              />
            </View>

            {/* Banner Text Content */}
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={isCancelled ? COLORS.mutedText : COLORS.mutedText}
            >
              {isCancelled ? 'Pickup Cancelled' : 'Amount Paid'}
            </CustomText>

            <CustomText
              fontFamily="plusBold"
              fontSize={36}
              color={COLORS.white}
              style={styles.amountText}
            >
              ₹ {amount}
            </CustomText>

            {/* Badges Row */}
            <View style={styles.badgesRow}>
              {/* Payment Method Badge */}
              <View
                style={[
                  styles.paymentBadge,
                  isCancelled && styles.paymentBadgeCancelled,
                ]}
              >
                <CustomIcon
                  Icon={ICONS.wallet}
                  width={verticalScale(16)}
                  height={verticalScale(16)}
                  style={styles.badgeWalletIcon}
                />
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={9}
                  color={COLORS.white}
                >
                  {paymentMode}
                </CustomText>
              </View>

              {/* Status Badge: Cancelled (Red) or Completed (Green) */}
              {isCancelled ? (
                <View style={styles.cancelledStatusBadge}>
                  <CustomIcon
                    Icon={ICONS.xmark}
                    width={verticalScale(16)}
                    height={verticalScale(16)}
                    style={styles.badgeCheckIcon}
                  />
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={9}
                    color={COLORS.white}
                  >
                    Cancelled
                  </CustomText>
                </View>
              ) : (
                <View style={styles.completedBadge}>
                  <CustomIcon
                    Icon={ICONS.checkIcon}
                    width={verticalScale(11)}
                    height={verticalScale(11)}
                    style={styles.badgeCheckIcon}
                  />
                  <CustomText
                    fontFamily="plusMedium"
                    fontSize={11}
                    color={COLORS.white}
                  >
                    Completed
                  </CustomText>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        {/* Section 1: ITEMS / ITEMS COLLECTED */}
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          {isCancelled ? 'ITEMS' : 'ITEMS COLLECTED'}
        </CustomText>

        <View style={styles.itemsList}>
          {collectedItems.map(item => (
            <View key={item.id} style={styles.itemCard}>
              <CustomIcon
                Icon={item.Icon}
                width={verticalScale(32)}
                height={verticalScale(32)}
              />

              <View style={styles.itemInfo}>
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={12}
                  color={COLORS.darkblue}
                >
                  {item.name}
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={10}
                  color={COLORS.secondaryText}
                  style={styles.itemDetail}
                >
                  {item.detail}
                </CustomText>
              </View>
            </View>
          ))}
        </View>

        {/* Section 2: PICKUP DETAILS */}
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={[styles.sectionTitle, styles.detailsSectionTitle]}
        >
          PICKUP DETAILS
        </CustomText>

        <View style={styles.detailsCard}>
          {detailsRows.map((row, index) => (
            <React.Fragment key={row.label}>
              <View style={styles.detailRow}>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={10}
                  color={COLORS.secondaryText}
                  style={styles.detailLabel}
                >
                  {row.label}
                </CustomText>
                <View style={styles.detailValueContainer}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={12}
                    lineHeight={18}
                    color={
                      row.isCancelledStatus
                        ? COLORS.accentRed
                        : COLORS.primaryText
                    }
                    style={styles.detailValue}
                  >
                    {row.value}
                  </CustomText>
                </View>
              </View>

              {index < detailsRows.length - 1 && (
                <View style={styles.rowDivider} />
              )}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PickupDetails;

const styles = StyleSheet.create({
  stateContainer: {
    padding: verticalScale(24),
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: horizontalScale(20),
    zIndex: 10,
  },
  headerTitle: {
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(40),
  },
  gradientContainer: {
    borderRadius: horizontalScale(12),
    overflow: 'hidden',
    width: '100%',
    marginBottom: verticalScale(24),
  },
  bannerCard: {
    borderRadius: horizontalScale(12),
    overflow: 'hidden',
    position: 'relative',
    padding: verticalScale(20),
  },
  watermarkContainer: {
    position: 'absolute',
    bottom: verticalScale(12),
    right: horizontalScale(11),
  },
  amountText: {
    marginTop: verticalScale(14),
    marginBottom: verticalScale(6),
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white10,
    borderRadius: 999,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    gap: verticalScale(8),
  },
  paymentBadgeCancelled: {
    backgroundColor: COLORS.fadeRed,
  },
  cancelledStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accentRed,
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(5),
    gap: horizontalScale(4),
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successGreen,
    borderRadius: 999,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    gap: verticalScale(4),
  },
  badgeWalletIcon: {
    marginRight: horizontalScale(2),
  },
  badgeCheckIcon: {
    marginRight: horizontalScale(2),
  },
  sectionTitle: {
    letterSpacing: 1,
    marginBottom: verticalScale(10),
  },
  detailsSectionTitle: {
    marginTop: verticalScale(20),
  },
  itemsList: {
    gap: verticalScale(10),
  },
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  itemIconCircle: {
    width: verticalScale(38),
    height: verticalScale(38),
    borderRadius: verticalScale(19),
    backgroundColor: COLORS.fillLightBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },
  itemDetail: {
    marginTop: verticalScale(2),
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: horizontalScale(16),
    paddingVertical: verticalScale(4),
  },
  detailLabel: {
    flexShrink: 0,
    paddingTop: verticalScale(2),
  },
  detailValueContainer: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  detailValue: {
    textAlign: 'right',
    flexShrink: 1,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.fillLightBackground,
    marginVertical: verticalScale(8),
  },
});

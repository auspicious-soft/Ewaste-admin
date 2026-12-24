import React, { FC } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

import ICONS from '../../../Assets/Icons';
import CustomIcon from '../../../Components/CustomIcon';
import { CustomText } from '../../../Components/CustomText';
import { CollectorJobDetailsScreenProps } from '../../../Typings/route';
import { useCollectorPickup } from '../../../Services/Apis/collector/getCollectorPickupApi';
import { toPickupRequestItem } from '../../../Services/Apis/collector/types';

import { formatLongDate } from '../../../Utilities/Formatters';
import {
  formatPaymentMode,
  getTotalItems,
  toItemRows,
} from '../../../Services/Apis/orders/types';

import COLORS from '../../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../../Utilities/Metrics';

const CollectorJobDetails: FC<CollectorJobDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const jobData =
    (route.params as any)?.jobData || (route.params as any)?.pickupData;

  // The full order is fetched; the passed card data only fills the screen while it loads
  const { data: order } = useCollectorPickup(jobData?.id);
  const pickup = order ? toPickupRequestItem(order) : null;
  const collectedItems = order ? toItemRows(order.items) : [];

  const amount = order?.amount ?? jobData?.amount ?? 0;
  const paymentMode = order
    ? formatPaymentMode(order)
    : jobData?.paymentMode ?? '';
  const paymentMethod = order?.paymentMethod
    ? order.paymentMethod === 'CASH'
      ? 'Cash'
      : 'UPI'
    : String(paymentMode).replace(/^Via /, '') || '-';
  const date = order
    ? formatLongDate(order.collectedAt || order.startTime)
    : jobData?.date ?? '';
  const itemsCount = order ? getTotalItems(order.items) : jobData?.itemsCount;
  const itemsCountText = itemsCount
    ? `${String(itemsCount).padStart(2, '0')} ${
        itemsCount === 1 ? 'Item' : 'Items'
      }`
    : '-';
  const status = order
    ? order.status === 'COMPLETED'
      ? 'Completed'
      : order.status === 'CANCELLED'
      ? 'Cancelled'
      : 'Pending'
    : jobData?.status ?? 'Completed';
  const location =
    pickup?.fullAddress || pickup?.address || jobData?.location || '-';

  const detailsRows = [
    { label: 'Date', value: date },
    { label: 'Payment method', value: paymentMethod },
    { label: 'Number of items', value: itemsCountText },
    { label: 'Status', value: status },
    { label: 'Location', value: location },
  ];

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
          Job History
        </CustomText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Banner Card */}
        <LinearGradient
          colors={[COLORS.gradientDarkBlue, COLORS.gradientRoyalBlue]}
          start={{ x: 0.65, y: 0.5 }}
          end={{ x: 0.768, y: 1.7 }}
          style={styles.gradientContainer}
        >
          <View style={styles.bannerCard}>
            {/* Ekovia Linear R Watermark Logo */}
            <View style={styles.watermarkContainer} pointerEvents="none">
              <CustomIcon
                Icon={ICONS.LinearR}
                width={horizontalScale(84)}
                height={verticalScale(76)}
              />
            </View>

            {/* Banner Text Content */}
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.mutedText}
            >
              Amount Paid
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
              <View style={styles.paymentBadge}>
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

              {/* Status Badge: Completed (Green) */}
              <View style={styles.completedBadge}>
                <CustomIcon
                  Icon={ICONS.checkIcon}
                  width={verticalScale(11)}
                  height={verticalScale(11)}
                  style={styles.badgeCheckIcon}
                />
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={10}
                  color={COLORS.white}
                >
                  {status}
                </CustomText>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Section 1: ITEMS COLLECTED */}
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          ITEMS COLLECTED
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
                    color={COLORS.primaryText}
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

export default CollectorJobDetails;

const styles = StyleSheet.create({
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
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.09,
    shadowRadius: 3,
    elevation: 10,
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
    shadowOpacity: 0.09,
    shadowRadius: 3,
    elevation: 10,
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
    shadowOpacity: 0.09,
    shadowRadius: 3,
    elevation: 10,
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

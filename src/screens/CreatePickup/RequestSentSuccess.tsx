import React, { FC, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { PickupCancelModal } from '../../Components/Modals';
import { getErrorMessage } from '../../Utilities/Formatters';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { WASTE_CATEGORIES } from './Step1ChooseWaste';
import { PickupDetailsData, WasteItemData } from './types';

export type PickupStatus =
  | 'waiting'
  | 'confirmed'
  | 'accepted'
  | 'completed'
  | 'cancelled';

export type AssignedCollector = {
  name: string;
  avatar?: string | null;
  subtitle?: string;
};

type RequestSentSuccessProps = {
  items: WasteItemData[];
  details: PickupDetailsData;
  requestId?: string;
  /** waiting = no collector yet, confirmed = collector assigned */
  status?: PickupStatus;
  collector?: AssignedCollector | null;
  /** Backend rule: cancellable until 4 hours before the slot */
  canCancel?: boolean;
  isCancelled?: boolean;
  cancellationNoticeText?: string;
  onBack: (isCollected?: boolean) => void;
  /** Should call the API and throw on failure */
  onCancelPickup?: () => Promise<unknown> | void;
};

const RequestSentSuccess: FC<RequestSentSuccessProps> = ({
  items,
  details,
  requestId = '',
  status = 'waiting',
  collector = null,
  canCancel = true,
  isCancelled = false,
  cancellationNoticeText,
  onBack,
  onCancelPickup,
}) => {
  const [currentStatus, setCurrentStatus] = useState<PickupStatus>(status);
  const [isCancelledState, setIsCancelledState] = useState<boolean>(
    Boolean(isCancelled),
  );
  const [canCancelState, setCanCancelState] = useState<boolean>(
    canCancel !== undefined ? canCancel : !isCancelled,
  );
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  useEffect(() => {
    if (status) {
      setCurrentStatus(status);
    }
  }, [status]);

  useEffect(() => {
    if (isCancelled !== undefined) {
      setIsCancelledState(isCancelled);
      if (isCancelled) {
        setCanCancelState(false);
      }
    }
  }, [isCancelled]);

  useEffect(() => {
    if (canCancel !== undefined) {
      setCanCancelState(canCancel);
    }
  }, [canCancel]);

  const isConfirmed =
    currentStatus === 'confirmed' || currentStatus === 'accepted';
  const isCompleted = currentStatus === 'completed';
  const isWaiting = currentStatus === 'waiting';
  const isCancelDisabled =
    !canCancelState || isCancelledState || isCompleted || isCancelling;
  const collectorName = collector?.name || 'your collector';

  // Step level for progress segments: 1 = Booked, 2 = Assigned, 3 = Pickup & Paid
  const stepLevel = isCompleted ? 3 : isConfirmed ? 2 : 1;

  const handleBackToHome = () => {
    const isCollected =
      !isCancelledState &&
      currentStatus !== 'cancelled' &&
      (isCompleted || stepLevel === 3);
    onBack(isCollected);
  };

  // Confirm cancel pickup from modal
  const handleConfirmCancel = async () => {
    setShowCancelModal(false);
    try {
      setIsCancelling(true);
      await onCancelPickup?.();
      setIsCancelledState(true);
      setCanCancelState(false);
      setCurrentStatus('cancelled');
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Could not cancel',
        message: getErrorMessage(error, 'Please try again in a moment.'),
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const getBadgeConfig = () => {
    if (isCancelledState || currentStatus === 'cancelled') {
      return {
        badgeStyle: styles.cancelledBadge,
        textStyle: styles.cancelledBadgeText,
        label: 'Cancelled',
      };
    }
    if (isConfirmed) {
      return {
        badgeStyle: styles.confirmedBadge,
        textStyle: styles.confirmedBadgeText,
        label: 'Confirmed',
      };
    }
    if (isCompleted) {
      return {
        badgeStyle: styles.confirmedBadge,
        textStyle: styles.confirmedBadgeText,
        label: 'Collected',
      };
    }
    return {
      badgeStyle: styles.waitingBadge,
      textStyle: styles.waitingBadgeText,
      label: 'Waiting',
    };
  };

  const badgeConfig = getBadgeConfig();

  // Helper to get category icon for an item
  const getItemIcon = (categoryId: string) => {
    const category = WASTE_CATEGORIES.find(c => c.id === categoryId);
    return category?.icon || ICONS.smartphone;
  };

  // Format time slot (e.g., "8 AM - 10 AM" -> "8 AM – 10 AM")
  const formatTimeSlot = (slot?: string) => {
    if (!slot) return '';
    return slot.replace(/\s*-\s*|\s*–\s*/g, ' – ');
  };

  const addressText = details.address?.label
    ? `${details.address.label} – ${details.address.address}`
    : details.address?.address || '';

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header with Back Button only */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={handleBackToHome}
          style={styles.backButton}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={verticalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 1. Hero Check Icon + Confirmation Title */}
        <View style={styles.heroSection}>
          <View style={styles.iconWrapper}>
            <CustomIcon
              Icon={
                isCompleted || isConfirmed
                  ? ICONS.greenTickIcon
                  : ICONS.requestSent
              }
              width={verticalScale(104)}
              height={verticalScale(100)}
            />
          </View>
          <CustomText
            fontFamily="plusBold"
            fontSize={18}
            color={COLORS.black}
            style={styles.heroTitle}
          >
            {isCompleted
              ? 'Pickup collected!'
              : isWaiting
              ? 'Booking in progress...'
              : 'Booking confirmed!'}
          </CustomText>
          <CustomText
            fontFamily="plusRegular"
            fontSize={14}
            color={COLORS.secondaryText}
            style={styles.heroSubtitle}
          >
            {isCancelledState
              ? 'This pickup has been cancelled.'
              : isCompleted
              ? `${collector?.name || 'The collector'} marked this pickup as collected.`
              : isWaiting
              ? 'We will assign a verified collector nearby shortly.'
              : `Pickup is confirmed. It has been assigned to ${collectorName}.`}
          </CustomText>
        </View>

        {/* 2. Request ID & Status Badge Card */}
        <View style={styles.requestIdCard}>
          <View>
            <CustomText
              fontFamily="plusRegular"
              fontSize={9}
              color={COLORS.secondaryText}
            >
              Booking Id
            </CustomText>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={COLORS.primaryText}
              style={styles.requestIdValue}
            >
              {requestId}
            </CustomText>
          </View>

          {/* Status badge */}
          <View style={badgeConfig.badgeStyle}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={9}
              style={badgeConfig.textStyle}
            >
              {badgeConfig.label}
            </CustomText>
          </View>
        </View>

        {/* 3. Status Section */}
        <View style={styles.statusSection}>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={14}
            color={COLORS.primaryText}
            style={styles.statusHeader}
          >
            Status
          </CustomText>

          {/* 3 Progress Bars */}
          <View style={styles.statusBarRow}>
            <View
              style={[
                styles.statusSegment,
                stepLevel >= 1
                  ? styles.statusSegmentActive
                  : styles.statusSegmentInactive,
              ]}
            />
            <View
              style={[
                styles.statusSegment,
                stepLevel >= 2
                  ? styles.statusSegmentActive
                  : styles.statusSegmentInactive,
              ]}
            />
            <View
              style={[
                styles.statusSegment,
                stepLevel >= 3
                  ? styles.statusSegmentActive
                  : styles.statusSegmentInactive,
              ]}
            />
          </View>

          {/* Step Labels */}
          <View style={styles.statusLabelsRow}>
            <View
              style={[styles.statusLabelCol, styles.alignLeft]}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={stepLevel >= 1 ? COLORS.primaryBlue : COLORS.mutedText}
              >
                Booked
              </CustomText>
            </View>

            <View
              style={[styles.statusLabelCol, styles.alignCenter]}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={stepLevel >= 2 ? COLORS.primaryBlue : COLORS.mutedText}
              >
                Assigned
              </CustomText>
            </View>

            <View
              style={[styles.statusLabelCol, styles.alignRight]}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={stepLevel >= 3 ? COLORS.primaryBlue : COLORS.mutedText}
              >
                Pickup & Paid
              </CustomText>
            </View>
          </View>
        </View>

        {/* Assigned Collector Card */}
        {isCancelledState && !collector ? null : !collector ? (
          <View style={styles.collectorCard}>
            <View style={styles.collectorWaitingIconBox}>
              <CustomIcon
                Icon={ICONS.clock}
                width={verticalScale(20)}
                height={verticalScale(20)}
              />
            </View>
            <View style={styles.collectorInfo}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.primaryText}
              >
                Assigning Collector...
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.secondaryText}
              >
                Finding a verified collector nearby...
              </CustomText>
            </View>
            <View style={styles.collectorWaitingBadge}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={9}
                color={COLORS.primaryBlue}
              >
                Waiting
              </CustomText>
            </View>
          </View>
        ) : (
          <View style={styles.collectorCard}>
            <Image
              source={
                collector?.avatar ? { uri: collector.avatar } : IMAGES.avatar
              }
              style={styles.collectorAvatar}
            />
            <View style={styles.collectorInfo}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.primaryText}
              >
                {collector?.name}
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.secondaryText}
              >
                {collector?.subtitle || 'Assigned Collector'}
              </CustomText>
            </View>
            <View style={styles.collectorBadge}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={9}
                color={COLORS.primaryBlue}
              >
                Assigned
              </CustomText>
            </View>
          </View>
        )}

        {/* 4. Your Items Section */}
        <View style={styles.sectionHeader}>
          <CustomText
            fontFamily="plusBold"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            YOUR ITEMS
          </CustomText>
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

        {/* 5. Pickup Details Section */}
        <View style={[styles.sectionHeader, styles.pickupSectionHeader]}>
          <CustomText
            fontFamily="plusBold"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            PICKUP DETAILS
          </CustomText>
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
      </ScrollView>

      {/* Fixed Bottom CTA: Back to Home & Cancel Pickup */}
      <View style={styles.bottomBarContainer}>
        {/* Notice text shown when pickup is cancelled or cancellation is within 4 hours */}
        {isCancelDisabled && !isCancelling && (
          <CustomText
            fontFamily="plusRegular"
            fontSize={10}
            color={COLORS.secondaryText}
            style={styles.cancellationNoticeText}
          >
            {isCancelledState
              ? 'This pickup has been cancelled.'
              : isCompleted
              ? 'This pickup has been collected.'
              : cancellationNoticeText ||
                'Cancellation is no longer available - your pickup is within 4 hours.'}
          </CustomText>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.homeButton}
            onPress={handleBackToHome}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.white}
            >
              Back to Home
            </CustomText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={isCancelDisabled ? 1 : 0.85}
            disabled={isCancelDisabled}
            style={[
              styles.cancelPickupButton,
              isCancelDisabled &&
                !isCancelling &&
                styles.cancelPickupButtonDisabled,
            ]}
            onPress={() => setShowCancelModal(true)}
          >
            {isCancelling ? (
              <ActivityIndicator size="small" color={COLORS.accentRed} />
            ) : (
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={isCancelDisabled ? COLORS.tertairyText : COLORS.accentRed}
              >
                Cancel Pickup
              </CustomText>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Cancel Confirmation Modal */}
      <PickupCancelModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirmCancel={handleConfirmCancel}
        collectorName={collector?.name}
      />
    </SafeAreaView>
  );
};

export default RequestSentSuccess;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(8),
    backgroundColor: COLORS.white,
  },
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(24),
  },
  heroSection: {
    alignItems: 'center',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(16),
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(16),
  },
  heroTitle: {
    textAlign: 'center',
    marginBottom: verticalScale(4),
  },
  heroSubtitle: {
    textAlign: 'center',
    lineHeight: verticalScale(22),
    width: '80%',
  },
  requestIdCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(8),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(13),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 12,
    marginBottom: verticalScale(16),
  },
  requestIdValue: {
    marginTop: verticalScale(2),
  },
  waitingBadge: {
    backgroundColor: COLORS.softBlueBg70,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    borderRadius: 14,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  waitingBadgeText: {
    color: COLORS.primaryBlue,
  },
  confirmedBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.successGreen,
    borderRadius: 14,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  confirmedBadgeText: {
    color: COLORS.successGreen,
  },
  cancelledBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: 14,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  cancelledBadgeText: {
    color: COLORS.secondaryText,
  },
  statusSection: {
    marginBottom: verticalScale(18),
  },
  statusHeader: {
    marginBottom: verticalScale(8),
  },
  statusBarRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  statusSegment: {
    flex: 1,
    height: verticalScale(6),
    borderRadius: verticalScale(99),
  },
  statusSegmentActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  statusSegmentInactive: {
    backgroundColor: COLORS.disabledMain,
  },
  statusLabelsRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    marginTop: verticalScale(6),
  },
  statusLabelCol: {
    flex: 1,
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  alignCenter: {
    alignItems: 'center',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  collectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(10),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(16),
  },
  collectorAvatar: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(18),
    marginRight: horizontalScale(10),
  },
  collectorInfo: {
    flex: 1,
  },
  collectorBadge: {
    backgroundColor: COLORS.softBlueBg70,
    borderRadius: verticalScale(8),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
  },
  collectorWaitingIconBox: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(18),
    backgroundColor: COLORS.softBlueBg70,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(10),
  },
  collectorWaitingBadge: {
    backgroundColor: COLORS.softBlueBg70,
    borderRadius: verticalScale(8),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  pickupSectionHeader: {
    marginTop: verticalScale(16),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(14),
    shadowColor: '#0F172A',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: verticalScale(10),
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderColor: COLORS.strokeBorder,
    marginTop: verticalScale(10),
    paddingTop: verticalScale(10),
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
  bottomBarContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.white,
  },
  cancellationNoticeText: {
    textAlign: 'center',
    marginBottom: verticalScale(12),
    lineHeight: verticalScale(16),
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  homeButton: {
    flex: 1,
    backgroundColor: COLORS.primaryBlue,
    borderRadius: verticalScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
  },
  cancelPickupButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.accentRed,
    borderRadius: verticalScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
  },
  cancelPickupButtonDisabled: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.tertairyText,
  },
});

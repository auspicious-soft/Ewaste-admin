import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import PickupCard from '../../Components/PickupCard';
import UserAvatar from '../../Components/UserAvatar';
import IMAGES from '../../Assets/Images';

import COLORS from '../../Utilities/Colors';
import { useAppSelector } from '../../Redux/store';
import { getUserInitials } from '../../Utilities/UserHelpers';
import {
  syncNotificationsFromOrders,
  useNotifications,
} from '../../Services/NotificationService';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';

import {
  findUnseenCollectedOrder,
  markCollectedOrderSeen,
  useUserOrders,
} from '../../Services/Apis/orders/getUserOrdersApi';
import {
  type ApiOrder,
  type ApiPublicUser,
  formatPaymentMode,
  toActivePickup,
  toPickupCardData,
} from '../../Services/Apis/orders/types';
import {
  asObject,
  formatOrderId,
  formatPersonName,
} from '../../Utilities/Formatters';

import { useProfileSync } from '../../Services/Apis/profile/getProfileApi';

import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../Services/useRefreshOnFocus';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { gridItemWidth, useResponsive } from '../../Utilities/Responsive';
import { AddressModal, PickupCollectedModal } from '../../Components/Modals';

type CategoryItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
};

const CATEGORIES: CategoryItem[] = [
  {
    id: 'smartphones',
    title: 'Smartphones',
    subtitle: 'Phones & Tablets',
    icon: ICONS.smartphone,
  },
  {
    id: 'laptops',
    title: 'Laptops',
    subtitle: 'Mac & PCs',
    icon: ICONS.laptops,
  },
  {
    id: 'monitors',
    title: 'TV & Monitors',
    subtitle: 'LEDs & CRT',
    icon: ICONS.monitor,
  },
  {
    id: 'appliances',
    title: 'Appliances',
    subtitle: 'Mixer, Oven, etc.',
    icon: ICONS.appliances,
  },
  {
    id: 'batteries',
    title: 'Batteries',
    subtitle: 'Dry Cell, Lithium etc.',
    icon: ICONS.batteries,
  },
  {
    id: 'others',
    title: 'Others',
    subtitle: 'Bulk E-Waste',
    icon: ICONS.cartbag,
  },
];

const CARD_GAP = horizontalScale(10);

const Home: FC = () => {
  const navigation = useNavigation<any>();
  // Desktop: dashboard in two columns, six categories per row
  const { isDesktop } = useResponsive();
  // Purpose: Read user's initials from Redux `userSlice` instead of hardcoding 'JD'
  const currentUser = useAppSelector(state => state.user.user);
  const role = useAppSelector(state => state.user.role);
  const userInitials = getUserInitials(currentUser, role);
  const { hasUnread } = useNotifications();
  const { selectedAddress, refetch: refetchAddresses } = useAddresses();
  useProfileSync();
  const activeOrdersQuery = useUserOrders('ACTIVE');
  const hasActiveOrder = !!activeOrdersQuery.data?.length;
  // While a pickup is in progress, check every 30s whether the collector has
  // marked it collected, so the "Pickup Collected?" modal can open.
  const completedOrdersQuery = useUserOrders('COMPLETED', {
    refetchInterval: hasActiveOrder ? 30 * 1000 : false,
  });
  const activePickup = useMemo(
    () =>
      activeOrdersQuery.data?.[0]
        ? toActivePickup(activeOrdersQuery.data[0])
        : null,
    [activeOrdersQuery.data],
  );
  const recentPickups = useMemo(
    () => (completedOrdersQuery.data ?? []).slice(0, 4).map(toPickupCardData),
    [completedOrdersQuery.data],
  );

  const { refetch: refetchActive } = activeOrdersQuery;
  const { refetch: refetchCompleted } = completedOrdersQuery;

  useEffect(() => {
    const orders = [
      ...(activeOrdersQuery.data ?? []),
      ...(completedOrdersQuery.data ?? []),
    ];
    if (orders.length > 0) {
      syncNotificationsFromOrders(orders, 'user');
    }
  }, [activeOrdersQuery.data, completedOrdersQuery.data]);
  const refreshAll = useCallback(
    () =>
      Promise.all([refetchActive(), refetchCompleted(), refetchAddresses()]),
    [refetchActive, refetchCompleted, refetchAddresses],
  );
  useRefreshOnFocus(refreshAll);
  const pullToRefresh = usePullToRefresh(refreshAll);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  // ---- "Pickup Collected?" modal ----
  // Opens on Home when a collector has marked one of this user's pickups collected
  // (in the last 48h) and the modal was not shown for that order yet.
  const isFocused = useIsFocused();
  const [collectedOrder, setCollectedOrder] = useState<ApiOrder | null>(null);
  const completedOrders = completedOrdersQuery.data;

  useEffect(() => {
    if (!isFocused || collectedOrder || !completedOrders) {
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    findUnseenCollectedOrder(completedOrders).then(order => {
      if (cancelled || !order) {
        return;
      }
      // the pickup is no longer active: refresh the "active pickup" card too
      refetchActive();
      // Delay opening modal by 1.2s after landing on Home screen
      timer = setTimeout(() => setCollectedOrder(order), 1200);
    });
    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [isFocused, collectedOrder, completedOrders, refetchActive]);

  /** Closes the modal and remembers the order, so it is not shown again. */
  const closeCollectedModal = async () => {
    if (collectedOrder) {
      await markCollectedOrderSeen(collectedOrder._id).catch(() => {});
    }
    setCollectedOrder(null);
  };

  const handleCloseCollectedModal = () => {
    closeCollectedModal();
  };

  const handleConfirmCollected = () => {
    closeCollectedModal();
  };

  const handleReportProblem = () => {
    const order = collectedOrder;
    closeCollectedModal();
    navigation.navigate('reportProblem', {
      orderId: order?._id,
      pickupId: order?.orderId,
      collectorName:
        formatPersonName(asObject<ApiPublicUser>(order?.collectorId)) ||
        'Your collector',
      amount: order?.amount ?? 0,
      paymentMode: order ? formatPaymentMode(order) : '',
    });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Top Fixed / Header Navigation */}
      <View style={styles.headerContainer}>
        {/* Location Dropdown Pill */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.locationPill}
          onPress={() => setAddressModalVisible(true)}
        >
          <CustomIcon
            Icon={ICONS.location}
            width={verticalScale(16)}
            height={verticalScale(16)}
          />
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={11}
            color={COLORS.textPrimary}
            numberOfLines={1}
            style={styles.locationText}
          >
            {selectedAddress?.address || 'Add your pickup address'}
          </CustomText>
          <CustomIcon
            Icon={ICONS.dropdown}
            width={verticalScale(14)}
            height={verticalScale(14)}
          />
        </TouchableOpacity>

        {/* Right Action Icons: Notification & Profile */}
        <View style={styles.headerRightActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.notificationButton}
            onPress={() => navigation.navigate('notifications')}
          >
            <CustomIcon
              Icon={ICONS.notification}
              width={verticalScale(22)}
              height={verticalScale(22)}
            />
            {hasUnread && <View style={styles.notificationDot} />}
          </TouchableOpacity>

          <UserAvatar
            avatar={currentUser?.avatar}
            initials={userInitials}
            onPress={() => navigation.navigate('tabs', { screen: 'profile' })}
          />
        </View>
      </View>

      {/* Scrollable Body */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
          />
        }
      >
        <View style={isDesktop && styles.desktopColumns}>
        <View style={isDesktop && styles.mainColumn}>
        {/* Banner Card */}
        <View style={styles.bannerCard}>
          {/* Subtle Graphic Watermark */}
          <View style={styles.bannerWatermark} pointerEvents="none">
            <CustomIcon
              Icon={ICONS.rsignature}
              width={verticalScale(122)}
              height={verticalScale(110)}
            />
          </View>

          {/* Banner Top Row */}
          <View style={styles.bannerTopRow}>
            <View style={styles.doorstepBadge}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={8}
                color={COLORS.white}
                style={styles.badgeText}
              >
                DOORSTEP PICKUP
              </CustomText>
            </View>

            <CustomText
              fontFamily="plusRegular"
              fontSize={10}
              color={COLORS.mutedText}
            >
              Paid at pickup
            </CustomText>
          </View>

          {/* Banner Headline */}
          <View style={styles.bannerHeadlineContainer}>
            <CustomText
              fontFamily="plusBold"
              fontSize={22}
              color={COLORS.white}
              lineHeight={28}
            >
              Turn Old Tech Into
            </CustomText>
            <CustomText
              fontFamily="plusBold"
              fontSize={22}
              color="#3B82F6"
              lineHeight={28}
            >
              Instant Cash
            </CustomText>
          </View>

          {/* Banner Subtitle */}
          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            lineHeight={20}
            style={styles.bannerSubtitle}
          >
            Get instant payout at pickup for your unused electronics.
          </CustomText>

          {/* Dispose E-Waste CTA Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.bannerButton}
            onPress={() => navigation.navigate('createPickup')}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={15}
              color={COLORS.white}
            >
              Dispose E-Waste Now
            </CustomText>
            <CustomIcon
              Icon={ICONS.darc}
              width={verticalScale(16)}
              height={verticalScale(16)}
            />
          </TouchableOpacity>
        </View>

        {/* Active Pickup Request Section */}
        {activePickup && (
          <>
            <View style={styles.sectionHeaderRow}>
              <CustomText
                fontFamily="plusBold"
                fontSize={11}
                color={COLORS.secondaryText}
                style={styles.sectionTitle}
              >
                ACTIVE PICKUP
              </CustomText>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  navigation.navigate('tabs', { screen: 'pickups' })
                }
              >
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={11}
                  color={COLORS.primaryBlue}
                >
                  View Details
                </CustomText>
              </TouchableOpacity>
            </View>

            {/* Active Pickup Request Card */}
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.activePickupCard}
              onPress={() =>
                navigation.navigate('pickupDetails', {
                  pickupData: { id: activePickup.id },
                })
              }
            >
              <View style={styles.activeCardHeader}>
                <View style={styles.activeCardLeftInfo}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={12}
                    color={COLORS.primaryText}
                  >
                    {activePickup.displayId}
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={9}
                    color={COLORS.secondaryText}
                  >
                    {activePickup.status}
                  </CustomText>
                </View>

                {/* Time Slot Pill */}
                <View style={styles.timeBadge}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={9}
                    color={COLORS.primaryBlue}
                  >
                    {activePickup.timeSlot}
                  </CustomText>
                </View>
              </View>
              <CustomText
                fontFamily="plusMedium"
                fontSize={10}
                color={COLORS.secondaryText}
                style={styles.itemDetailText}
              >
                {activePickup.details}
              </CustomText>

              {/* Segmented Progress Bar */}
              <View style={styles.progressBarContainer}>
                {[1, 2, 3].map(step => (
                  <View
                    key={step}
                    style={[
                      styles.progressSegment,
                      activePickup.progressStep >= step
                        ? styles.progressActive
                        : styles.progressInactive,
                    ]}
                  />
                ))}
              </View>

              {/* Step Labels */}
              <View style={styles.progressLabelsContainer}>
                <View
                  style={[styles.progressLabelCol, styles.progressLabelLeft]}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={10}
                    color={COLORS.primaryBlue}
                  >
                    Booked
                  </CustomText>
                </View>

                <View
                  style={[styles.progressLabelCol, styles.progressLabelCenter]}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={10}
                    color={
                      activePickup.progressStep >= 2
                        ? COLORS.primaryBlue
                        : COLORS.mutedText
                    }
                  >
                    Assigned
                  </CustomText>
                </View>

                <View
                  style={[styles.progressLabelCol, styles.progressLabelRight]}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={10}
                    color={
                      activePickup.progressStep >= 3
                        ? COLORS.primaryBlue
                        : COLORS.mutedText
                    }
                  >
                    Pickup & Paid
                  </CustomText>
                </View>
              </View>

              {activePickup.collector && (
                <>
                  <View style={styles.collectorDivider} />

                  {/* Collector Info & Action */}
                  <View style={styles.collectorContainer}>
                    <View style={styles.collectorLeft}>
                      <Image
                        source={
                          activePickup.collector.avatar
                            ? { uri: activePickup.collector.avatar }
                            : IMAGES.avatar
                        }
                        style={styles.collectorAvatar}
                      />
                      <View style={styles.collectorTextContainer}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={12}
                          color={COLORS.primaryText}
                        >
                          {activePickup.collector.name}
                        </CustomText>
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={10}
                          color={COLORS.secondaryText}
                        >
                          {activePickup.collector.pickupsCount}
                        </CustomText>
                      </View>
                    </View>

                    {!!activePickup.collector.phone && (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                          Linking.openURL(
                            `tel:${activePickup.collector?.phone}`,
                          ).catch(() => {})
                        }
                        style={styles.callButton}
                      >
                        <CustomIcon
                          Icon={ICONS.callIcon}
                          width={verticalScale(32)}
                          height={verticalScale(32)}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              )}
            </TouchableOpacity>
          </>
        )}

        {/* Select Waste Category Section */}
        <View style={styles.categorySectionHeader}>
          <CustomText
            fontFamily="plusBold"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            SELECT WASTE CATEGORY
          </CustomText>
        </View>

        {/* Category Grid */}
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(item => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.7}
              style={[
                styles.categoryCard,
                { width: gridItemWidth(isDesktop ? 3 : 3, CARD_GAP) },
              ]}
              onPress={() =>
                navigation.navigate('createPickup', { categoryId: item.id })
              }
            >
              <CustomIcon
                Icon={item.icon}
                width={verticalScale(40)}
                height={verticalScale(40)}
              />
              <CustomText
                fontFamily="plusBold"
                fontSize={11}
                color={COLORS.darkblue}
                style={styles.categoryTitle}
                numberOfLines={1}
              >
                {item.title}
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.mutedText}
                style={styles.categorySubtitle}
                numberOfLines={1}
              >
                {item.subtitle}
              </CustomText>
            </TouchableOpacity>
          ))}
        </View>

        </View>

        <View style={isDesktop && styles.sideColumn}>
        {/* Recent Pickups Section */}
        <View
          style={[
            styles.recentSectionHeader,
            isDesktop && styles.recentSectionHeaderDesktop,
          ]}
        >
          <CustomText
            fontFamily="plusBold"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            RECENT PICKUPS
          </CustomText>
          {recentPickups.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate('tabs', { screen: 'history' })}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={11}
                color={COLORS.secondaryText}
              >
                View History
              </CustomText>
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Pickups Cards */}
        <View style={styles.recentListContainer}>
          {completedOrdersQuery.isLoading && (
            <ActivityIndicator color={COLORS.primaryBlue} />
          )}
          {!completedOrdersQuery.isLoading && recentPickups.length === 0 && (
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
            >
              No pickups yet. Book your first pickup above.
            </CustomText>
          )}
          {recentPickups.map(item => (
            <PickupCard
              key={item.id}
              item={item}
              onPress={() =>
                navigation.navigate('pickupDetails', { pickupData: item })
              }
              onPressDetails={() =>
                navigation.navigate('pickupDetails', { pickupData: item })
              }
            />
          ))}
        </View>
        </View>
        </View>
      </ScrollView>

      {/* Address Selection Modal / Bottom Sheet */}
      <AddressModal
        visible={addressModalVisible}
        onClose={() => setAddressModalVisible(false)}
        onAddNewAddress={() => {
          navigation.navigate('editAddress', { mode: 'add' });
        }}
      />
      {/* Pickup Collected Confirmation Modal */}
      <PickupCollectedModal
        visible={!!collectedOrder}
        onClose={handleCloseCollectedModal}
        onConfirm={handleConfirmCollected}
        onReportProblem={handleReportProblem}
        collectorName={
          formatPersonName(
            asObject<ApiPublicUser>(collectedOrder?.collectorId),
          ) || 'Your collector'
        }
        pickupId={formatOrderId(collectedOrder?.orderId)}
        amount={collectedOrder?.amount ?? 0}
        paymentMode={collectedOrder ? formatPaymentMode(collectedOrder) : ''}
      />
    </SafeAreaView>
  );
};

export default Home;

const styles = StyleSheet.create({
  collectorDivider: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginVertical: verticalScale(14),
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.white,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.offwhite,
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: verticalScale(100),
    gap: horizontalScale(6),
    maxWidth: '62%',
  },
  locationText: {
    flexShrink: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  notificationButton: {
    width: verticalScale(38),
    height: verticalScale(38),
    borderRadius: verticalScale(18),
    backgroundColor: COLORS.lightbackground,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: verticalScale(4),
    right: verticalScale(4),
    width: verticalScale(8),
    height: verticalScale(8),
    borderRadius: verticalScale(8),
    backgroundColor: COLORS.primaryBlue,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(130),
  },
  scrollContentDesktop: {
    paddingHorizontal: 32,
    paddingTop: 8,
    paddingBottom: 40,
  },
  desktopColumns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
  },
  mainColumn: {
    flex: 1.5,
    minWidth: 0,
  },
  sideColumn: {
    flex: 1,
    minWidth: 0,
  },
  recentSectionHeaderDesktop: {
    marginTop: 0,
  },
  bannerCard: {
    backgroundColor: COLORS.black,
    borderRadius: verticalScale(12),
    padding: horizontalScale(20),
    overflow: 'hidden',
    position: 'relative',
  },
  bannerWatermark: {
    position: 'absolute',
    right: horizontalScale(8),
    top: verticalScale(67),
  },
  bannerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  doorstepBadge: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: verticalScale(100),
    paddingVertical: verticalScale(4),
    paddingHorizontal: horizontalScale(10),
  },
  badgeText: {
    letterSpacing: 1,
  },
  bannerHeadlineContainer: {
    marginTop: verticalScale(14),
  },
  bannerSubtitle: {
    marginTop: verticalScale(4),
    width: '70%',
  },
  bannerButton: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: verticalScale(8),
    paddingVertical: verticalScale(14),
    marginTop: verticalScale(15),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  activePickupCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(18),
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: horizontalScale(16),
    shadowColor: '#0F172A',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 10,
  },
  activeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  activeCardLeftInfo: {
    flex: 1,
    marginRight: horizontalScale(8),
  },
  itemDetailText: {
    marginTop: verticalScale(4),
  },
  timeBadge: {
    backgroundColor: COLORS.softBlueBg,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    borderRadius: 16,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    marginTop: verticalScale(14),
  },
  progressSegment: {
    flex: 1,
    height: verticalScale(6),
    borderRadius: 10,
  },
  progressActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  progressInactive: {
    backgroundColor: COLORS.disabledMain,
  },
  progressLabelsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    marginTop: verticalScale(6),
  },
  progressLabelCol: {
    flex: 1,
  },
  progressLabelLeft: {
    alignItems: 'flex-start',
  },
  progressLabelCenter: {
    alignItems: 'center',
  },
  progressLabelRight: {
    alignItems: 'flex-end',
  },
  collectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  collectorAvatar: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(18),
    backgroundColor: COLORS.border,
  },
  collectorTextContainer: {
    justifyContent: 'center',
  },

  callButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  categorySectionHeader: {
    marginTop: verticalScale(22),
    marginBottom: verticalScale(12),
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  categoryCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTitle: {
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
  categorySubtitle: {
    marginTop: verticalScale(2),
    textAlign: 'center',
  },
  recentSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  recentListContainer: {
    gap: verticalScale(12),
  },
});

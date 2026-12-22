import React, { FC, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../../Assets/Icons';
import CustomIcon from '../../../Components/CustomIcon';
import { CustomText } from '../../../Components/CustomText';
import UserAvatar from '../../../Components/UserAvatar';
import NavigationMapModal, {
  DestinationInfo,
} from '../../../Components/Modals/NavigationMapModal';
import { useCollectorDashboard } from '../../../Services/Apis/collector/getCollectorDashboardApi';
import type { PickupRequestItem } from '../../../Services/Apis/collector/types';
import { formatLongDate, formatOrderId } from '../../../Utilities/Formatters';
import { useProfileSync } from '../../../Services/Apis/profile/getProfileApi';
import {
  syncNotificationsFromOrders,
  useNotifications,
} from '../../../Services/NotificationService';
import { useRefreshOnFocus } from '../../../Services/useRefreshOnFocus';
import { useAppSelector } from '../../../Redux/store';
import { getUserInitials } from '../../../Utilities/UserHelpers';
import { CollectorHomeScreenProps } from '../../../Typings/route';
import COLORS from '../../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../../Utilities/Metrics';

type OverviewCardProps = {
  icon: any;
  label: string;
  value: string;
  bgColor: string;
};

const OverviewCard: FC<OverviewCardProps> = ({
  icon,
  label,
  value,
  bgColor,
}) => (
  <View style={[styles.overviewCard, { backgroundColor: bgColor }]}>
    <CustomIcon
      Icon={icon}
      width={horizontalScale(24)}
      height={verticalScale(24)}
    />
    <CustomText
      fontFamily="plusMedium"
      fontSize={12}
      color={COLORS.secondaryText}
      style={styles.overviewLabel}
    >
      {label}
    </CustomText>
    <CustomText
      fontFamily="plusBold"
      fontSize={18}
      color={COLORS.darkblue}
      style={styles.overviewValue}
    >
      {value}
    </CustomText>
  </View>
);

type UpcomingPickupItemProps = {
  name: string;
  pickupId: string;
  time: string;
  onPress?: () => void;
};

const UpcomingPickupItem: FC<UpcomingPickupItemProps> = ({
  name,
  pickupId,
  time,
  onPress,
}) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={onPress}
    style={styles.upcomingCard}
  >
    <View style={styles.upcomingLeft}>
      <View style={styles.upcomingIconContainer}>
        <CustomIcon
          Icon={ICONS.blackcheck}
          width={horizontalScale(14)}
          height={verticalScale(14)}
        />
      </View>
      <View style={styles.upcomingTextContainer}>
        <CustomText fontFamily="plusBold" fontSize={12} color={COLORS.darkblue}>
          {name}
        </CustomText>
        <CustomText
          fontFamily="plusMedium"
          fontSize={10}
          color={COLORS.secondaryText}
          style={styles.upcomingIdText}
        >
          {pickupId}
        </CustomText>
      </View>
    </View>

    <CustomText fontFamily="plusBold" fontSize={11} color={COLORS.darkblue}>
      {time}
    </CustomText>
  </TouchableOpacity>
);

const CollectorHome: FC<CollectorHomeScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const currentUser = useAppSelector(state => state.user.user);
  const role = useAppSelector(state => state.user.role);
  const userInitials = getUserInitials(currentUser, role);
  const { pickUps, completed, pending, activePickups, upcomingPickups, query } =
    useCollectorDashboard();
  const { hasUnread } = useNotifications();
  useProfileSync();
  useRefreshOnFocus(query.refetch);

  useEffect(() => {
    if (!query.data) {
      return;
    }
    const orders = [
      ...(query.data.activePickups ?? []),
      ...(query.data.upcomingPickups ?? []),
    ];
    if (orders.length > 0) {
      syncNotificationsFromOrders(orders, 'collector');
    }
  }, [query.data]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationInfo | null>(null);

  const activePickup: PickupRequestItem | null = activePickups[0] ?? null;
  const pad2 = (n: number) => String(n).padStart(2, '0');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleOpenNotifications = () => {
    navigation.navigate('notifications');
  };

  const handleOpenProfile = () => {
    navigation.navigate('collectorProfile');
  };

  const handleViewAllActive = () => {
    navigation.navigate('collectorMyPickups');
  };

  const handleViewAllUpcoming = () => {
    navigation.navigate('collectorMyPickups');
  };

  const handleViewDetails = (item: PickupRequestItem) => {
    navigation.navigate('collectorRequestDetails', { request: item });
  };

  const handleNavigate = (item: PickupRequestItem) => {
    setSelectedDestination({
      id: item.id,
      requestId: item.requestId,
      title: item.customerName || 'Customer',
      category: item.category,
      itemCount: item.itemCount,
      address: item.address,
      fullAddress: item.fullAddress || item.address,
      distance: item.distance,
      latitude: item.latitude,
      longitude: item.longitude,
    });
    setIsMapVisible(true);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={{flexDirection:'row'}}>
          <CustomText
            fontFamily="plusBold"
            fontSize={22}
            color={COLORS.primaryText}
          >
            Hello{' '}
          </CustomText>
            <CustomText
              fontFamily="plusBold"
              fontSize={22}
              color={COLORS.primaryBlue}
            >
              {currentUser?.firstName?.trim() ||
                (role === 'collector' ? 'Collector' : 'User')}
            </CustomText>
            </View>
          <CustomText
            fontFamily="plusRegular"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.collectorId}
          >
            {`Collector ID: ${currentUser?.collectorId || '-'}`}
          </CustomText>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.notificationButton}
            onPress={handleOpenNotifications}
          >
            <CustomIcon
              Icon={ICONS.notification}
              width={verticalScale(20)}
              height={verticalScale(20)}
            />
            {hasUnread && <View style={styles.notificationDot} />}
          </TouchableOpacity>

          <UserAvatar
            avatar={currentUser?.avatar}
            initials={userInitials}
            onPress={handleOpenProfile}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, verticalScale(16)) + verticalScale(90),
          },
        ]}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Today's Overview Section */}
        <View style={styles.sectionHeaderRow}>
          <CustomText
            fontFamily="plusBold"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            TODAY'S OVERVIEW
          </CustomText>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={12}
            color={COLORS.secondaryText}
          >
            {formatLongDate(new Date())}
          </CustomText>
        </View>

        <View style={styles.overviewRow}>
          <OverviewCard
            icon={ICONS.boxiso}
            label="Pickups"
            value={pad2(pickUps)}
            bgColor={COLORS.lightbluebackground}
          />
          <OverviewCard
            icon={ICONS.greencheckcircle}
            label="Completed"
            value={pad2(completed)}
            bgColor={COLORS.lightgreenbackground}
          />
          <OverviewCard
            icon={ICONS.clock}
            label="Pending"
            value={pad2(pending)}
            bgColor={COLORS.lightyellowbackground}
          />
        </View>

        {/* Active Pickup Section */}
        <View
          style={[styles.sectionHeaderRow, styles.activePickupSectionHeader]}
        >
          <CustomText
            fontFamily="plusBold"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            ACTIVE PICKUP
          </CustomText>
          {activePickups.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={handleViewAllActive}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                View All
              </CustomText>
            </TouchableOpacity>
          )}
        </View>

        {/* Active Pickup Card */}
        {!activePickup ? (
          <View style={styles.emptyCard}>
            {query.isLoading ? (
              <ActivityIndicator color={COLORS.primaryBlue} />
            ) : (
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.emptyText}
              >
                {query.isError
                  ? 'Could not load your pickups. Pull down to retry.'
                  : 'No pickups scheduled for today.'}
              </CustomText>
            )}
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handleViewDetails(activePickup)}
            style={styles.activePickupCard}
          >
            <View style={styles.cardTopRow}>
              <View style={styles.customerInfo}>
                <CustomText
                  fontFamily="plusBold"
                  fontSize={12}
                  color={COLORS.primaryText}
                >
                  {activePickup.customerName || 'Customer'}
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={10}
                  color={COLORS.secondaryText}
                  style={styles.pickupIdSubtitle}
                >
                  Pickup {formatOrderId(activePickup.requestId)}
                </CustomText>
              </View>

              <View style={styles.assignedBadge}>
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={11}
                  color={COLORS.primaryBlue}
                >
                  {activePickup.badge}
                </CustomText>
              </View>
            </View>

            {/* Details */}
            <View style={styles.detailsContainer}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleNavigate(activePickup)}
                style={styles.addressRow}
              >
                <View style={styles.infoLeftItem}>
                  <CustomIcon
                    Icon={ICONS.greymappin}
                    width={horizontalScale(14)}
                    height={verticalScale(14)}
                  />
                  <CustomText
                    fontFamily="plusMedium"
                    fontSize={11}
                    color={COLORS.secondaryText}
                  >
                    {activePickup.address}
                  </CustomText>
                </View>

                <View style={styles.distanceItem}>
                  <CustomIcon
                    Icon={ICONS.greynavigation}
                    width={horizontalScale(14)}
                    height={verticalScale(14)}
                  />
                  <CustomText
                    fontFamily="plusMedium"
                    fontSize={11}
                    color={COLORS.secondaryText}
                  >
                    {activePickup.distance}
                  </CustomText>
                </View>
              </TouchableOpacity>

              <View style={styles.infoLeftItem}>
                <CustomIcon
                  Icon={ICONS.greyClock}
                  width={horizontalScale(14)}
                  height={verticalScale(14)}
                />
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={11}
                  color={COLORS.secondaryText}
                >
                  {activePickup.dateTime}
                </CustomText>
              </View>

              <View style={styles.infoLeftItem}>
                <CustomIcon
                  Icon={ICONS.greyboxiso}
                  width={horizontalScale(14)}
                  height={verticalScale(14)}
                />
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={11}
                  color={COLORS.secondaryText}
                >
                  {`${activePickup.category} • ${activePickup.itemCount}`}
                </CustomText>
              </View>
            </View>

            {/* Buttons Row */}
            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleViewDetails(activePickup)}
                style={styles.viewDetailsButton}
              >
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={11}
                  color={COLORS.primaryBlue}
                >
                  View Details
                </CustomText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleNavigate(activePickup)}
                style={styles.navigateButton}
              >
                <CustomIcon
                  Icon={ICONS.navigation}
                  width={horizontalScale(20)}
                  height={verticalScale(20)}
                />
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={11}
                  color={COLORS.white}
                >
                  Navigate
                </CustomText>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}

        {/* Upcoming Pickups Section */}
        <View
          style={[styles.sectionHeaderRow, styles.upcomingPickupsSectionHeader]}
        >
          <CustomText
            fontFamily="plusBold"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.sectionTitle}
          >
            UPCOMING PICKUPS
          </CustomText>
          {upcomingPickups.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={handleViewAllUpcoming}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                View All
              </CustomText>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.upcomingList}>
          {upcomingPickups.length === 0 ? (
            <CustomText
              fontFamily="plusMedium"
              fontSize={12}
              color={COLORS.secondaryText}
              style={styles.emptyText}
            >
              No upcoming pickups.
            </CustomText>
          ) : (
            upcomingPickups
              .slice(0, 5)
              .map(item => (
                <UpcomingPickupItem
                  key={item.id}
                  name={item.customerName || 'Customer'}
                  pickupId={`Pickup ${formatOrderId(item.requestId)}`}
                  time={item.dateTime}
                  onPress={() => handleViewDetails(item)}
                />
              ))
          )}
        </View>
      </ScrollView>

      {/* Interactive Map Navigation Modal */}
      <NavigationMapModal
        visible={isMapVisible}
        destination={selectedDestination}
        onClose={() => {
          setIsMapVisible(false);
          setSelectedDestination(null);
        }}
      />
    </SafeAreaView>
  );
};

export default CollectorHome;

const styles = StyleSheet.create({
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(12),
  },
  headerLeft: {
    gap: verticalScale(2),
  },
  collectorId: {
    marginTop: verticalScale(2),
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  notificationButton: {
    width: verticalScale(40),
    height: verticalScale(40),
    borderRadius: verticalScale(20),
    backgroundColor: COLORS.lightbackground,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: verticalScale(6),
    right: verticalScale(6),
    width: verticalScale(7),
    height: verticalScale(7),
    borderRadius: verticalScale(4),
    backgroundColor: COLORS.primaryBlue,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  overviewCard: {
    flex: 1,
    borderRadius: horizontalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(14),
    minHeight: verticalScale(103),
    borderWidth: 0.5,
    borderColor: COLORS.stroke,
  },
  overviewLabel: {
    marginTop: verticalScale(12),
  },
  overviewValue: {
    marginTop: verticalScale(4),
  },
  activePickupSectionHeader: {
    marginTop: verticalScale(22),
  },
  activePickupCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 12,
    elevation: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customerInfo: {
    gap: verticalScale(2),
  },
  pickupIdSubtitle: {
    marginTop: verticalScale(2),
  },
  assignedBadge: {
    backgroundColor: COLORS.softBlueBg,
    borderWidth: verticalScale(1),
    borderColor: COLORS.stroke,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(5),
    borderRadius: horizontalScale(14),
  },
  detailsContainer: {
    marginTop: verticalScale(14),
    gap: verticalScale(8),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLeftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  distanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    marginTop: verticalScale(18),
  },
  viewDetailsButton: {
    flex: 1,
    borderRadius: horizontalScale(21),
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(16),
  },
  navigateButton: {
    flex: 1,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(16),
    borderRadius: horizontalScale(21),
    backgroundColor: COLORS.primaryBlue,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: horizontalScale(6),
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  upcomingPickupsSectionHeader: {
    marginTop: verticalScale(22),
  },
  upcomingList: {
    gap: verticalScale(10),
  },
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.fillLightBackground,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  upcomingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  upcomingIconContainer: {
    width: verticalScale(32),
    height: verticalScale(32),
    borderRadius: horizontalScale(10),
    backgroundColor: COLORS.lightBorder,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  upcomingTextContainer: {
    gap: verticalScale(2),
  },
  upcomingIdText: {
    marginTop: verticalScale(1),
  },
});

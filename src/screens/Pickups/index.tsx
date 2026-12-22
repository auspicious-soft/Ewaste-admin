import React, { ComponentRef, FC, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import PickupCard from '../../Components/PickupCard';
import IMAGES from '../../Assets/Images';
import { useUserOrders } from '../../Services/Apis/orders/getUserOrdersApi';
import {
  toActivePickup,
  toCancelledPickup,
  toPickupCardData,
} from '../../Services/Apis/orders/types';
import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../Services/useRefreshOnFocus';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type FilterType = 'all' | 'active' | 'completed' | 'cancelled';

const FILTER_LABELS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const Pickups: FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { width: viewportWidth } = useWindowDimensions();
  // Web: pages are as wide as the pager (a centred column on desktops), measured on layout
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const windowWidth = measuredWidth || viewportWidth;
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  const pagerRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const tabsScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const isProgrammaticScrollRef = useRef(false);

  const ordersQuery = useUserOrders();
  useRefreshOnFocus(ordersQuery.refetch);
  const pullToRefresh = usePullToRefresh(ordersQuery.refetch);

  const { activePickups, pastPickups, cancelledPickups } = useMemo(() => {
    const orders = ordersQuery.data ?? [];
    return {
      // soonest first
      activePickups: orders
        .filter(o => o.status === 'PENDING')
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
        .map(toActivePickup),
      pastPickups: orders
        .filter(o => o.status === 'COMPLETED')
        .map(toPickupCardData),
      cancelledPickups: orders
        .filter(o => o.status === 'CANCELLED')
        .map(toCancelledPickup),
    };
  }, [ordersQuery.data]);

  const counts: Record<FilterType, number> = {
    all: activePickups.length + pastPickups.length + cancelledPickups.length,
    active: activePickups.length,
    completed: pastPickups.length,
    cancelled: cancelledPickups.length,
  };
  const FILTER_TABS = FILTER_LABELS.map(tab => ({
    ...tab,
    label: `${tab.label} (${counts[tab.id]})`,
  }));

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch(err => {
      console.warn('Failed to make a phone call:', err);
    });
  };

  const scrollTabPillIntoView = (index: number) => {
    tabsScrollRef.current?.scrollTo({
      x: Math.max(0, (index - 1) * horizontalScale(80)),
      animated: true,
    });
  };

  const handleSelectFilter = (filter: FilterType, index: number) => {
    if (filter === selectedFilter) {
      return;
    }
    isProgrammaticScrollRef.current = true;
    setSelectedFilter(filter);
    scrollTabPillIntoView(index);
    pagerRef.current?.scrollTo({ x: index * windowWidth, animated: true });
    // react-native-web sends no drag / momentum-end events to clear the flag
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 600);
  };

  const handlePagerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScrollRef.current || windowWidth <= 0) {
      return;
    }
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / windowWidth);
    const nextTab = FILTER_TABS[pageIndex];
    if (nextTab && nextTab.id !== selectedFilter) {
      setSelectedFilter(nextTab.id);
      scrollTabPillIntoView(pageIndex);
    }
  };

  const handlePagerScrollBeginDrag = () => {
    isProgrammaticScrollRef.current = false;
  };

  const handlePagerMomentumEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    isProgrammaticScrollRef.current = false;
    if (windowWidth <= 0) {
      return;
    }
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / windowWidth);
    const nextTab = FILTER_TABS[pageIndex];
    if (nextTab && nextTab.id !== selectedFilter) {
      setSelectedFilter(nextTab.id);
      scrollTabPillIntoView(pageIndex);
    }
  };

  const renderFilterPage = (filter: FilterType) => {
    const showActive = filter === 'all' || filter === 'active';
    const showCompleted = filter === 'all' || filter === 'completed';
    const showCancelled = filter === 'all' || filter === 'cancelled';

    return (
      <View key={filter} style={[styles.pageContainer, { width: windowWidth }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.pageScrollContent,
            {
              paddingBottom:
                Math.max(insets.bottom, verticalScale(16)) + verticalScale(100),
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={pullToRefresh.refreshing}
              onRefresh={pullToRefresh.onRefresh}
            />
          }
        >
          {ordersQuery.isLoading && (
            <ActivityIndicator
              color={COLORS.primaryBlue}
              style={styles.loaderSpacing}
            />
          )}

          {ordersQuery.isError && !ordersQuery.data && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => ordersQuery.refetch()}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.accentRed}
                style={styles.stateText}
              >
                Could not load your pickups. Tap to retry.
              </CustomText>
            </TouchableOpacity>
          )}

          {!ordersQuery.isLoading &&
            !ordersQuery.isError &&
            counts[filter] === 0 && (
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.stateText}
              >
                No pickups here yet.
              </CustomText>
            )}

          {/* ACTIVE PICKUPS SECTION */}
          {showActive && activePickups.length > 0 && (
            <View style={styles.sectionContainer}>
              <CustomText
                fontFamily="plusBold"
                fontSize={11}
                color={COLORS.secondaryText}
                style={styles.sectionTitle}
              >
                ACTIVE PICKUPS
              </CustomText>

              <View style={styles.activeListContainer}>
                {activePickups.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.85}
                    style={styles.activePickupCard}
                    onPress={() =>
                      navigation.navigate('pickupDetails', {
                        pickupData: { id: item.id },
                      })
                    }
                  >
                    {/* Top Row: ID & Time Slot Badge */}
                    <View style={styles.activeCardHeader}>
                      <View style={styles.activeCardLeftInfo}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={12}
                          color={COLORS.primaryText}
                        >
                          {item.displayId}
                        </CustomText>
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={9}
                          color={COLORS.secondaryText}
                          style={styles.collectorAcceptedText}
                        >
                          {item.status}
                        </CustomText>
                      </View>

                      {/* Time Slot Pill Badge */}
                      <View style={styles.timeBadge}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={9}
                          color={COLORS.primaryBlue}
                        >
                          {item.timeSlot}
                        </CustomText>
                      </View>
                    </View>

                    {/* Waste Item Detail */}
                    <CustomText
                      fontFamily="plusMedium"
                      fontSize={10}
                      color={COLORS.secondaryText}
                      style={styles.itemDetailText}
                    >
                      {item.details}
                    </CustomText>

                    {/* Segmented Progress Bar */}
                    <View style={styles.progressBarContainer}>
                      <View
                        style={[
                          styles.progressSegment,
                          item.progressStep >= 1
                            ? styles.progressActive
                            : styles.progressInactive,
                        ]}
                      />
                      <View
                        style={[
                          styles.progressSegment,
                          item.progressStep >= 2
                            ? styles.progressActive
                            : styles.progressInactive,
                        ]}
                      />
                      <View
                        style={[
                          styles.progressSegment,
                          item.progressStep >= 3
                            ? styles.progressActive
                            : styles.progressInactive,
                        ]}
                      />
                    </View>

                    {/* Progress Step Labels */}
                    <View style={styles.progressLabelsContainer}>
                      <View
                        style={[
                          styles.progressLabelCol,
                          styles.progressLabelLeft,
                        ]}
                      >
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={10}
                          color={
                            item.progressStep >= 1
                              ? COLORS.primaryBlue
                              : COLORS.mutedText
                          }
                        >
                          Booked
                        </CustomText>
                      </View>

                      <View
                        style={[
                          styles.progressLabelCol,
                          styles.progressLabelCenter,
                        ]}
                      >
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={10}
                          color={
                            item.progressStep >= 2
                              ? COLORS.primaryBlue
                              : COLORS.mutedText
                          }
                        >
                          Assigned
                        </CustomText>
                      </View>

                      <View
                        style={[
                          styles.progressLabelCol,
                          styles.progressLabelRight,
                        ]}
                      >
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={10}
                          color={
                            item.progressStep >= 3
                              ? COLORS.primaryBlue
                              : COLORS.mutedText
                          }
                        >
                          Pickup & Paid
                        </CustomText>
                      </View>
                    </View>

                    {/* Collector Info & Action */}
                    {item.collector && (
                      <View style={styles.collectorContainer}>
                        <View style={styles.collectorLeft}>
                          <Image
                            source={
                              item.collector.avatar
                                ? { uri: item.collector.avatar }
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
                              {item.collector.name}
                            </CustomText>
                            <CustomText
                              fontFamily="plusRegular"
                              fontSize={10}
                              color={COLORS.secondaryText}
                            >
                              {item.collector.pickupsCount}
                            </CustomText>
                          </View>
                        </View>

                        {!!item.collector.phone && (
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => handleCall(item.collector!.phone)}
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
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* PAST PICKUPS SECTION */}
          {showCompleted && pastPickups.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.pastSectionHeader}>
                <CustomText
                  fontFamily="plusBold"
                  fontSize={11}
                  color={COLORS.secondaryText}
                  style={styles.sectionTitle}
                >
                  PAST PICKUPS
                </CustomText>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation.navigate('tabs', { screen: 'history' })
                  }
                >
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={11}
                    color={COLORS.secondaryText}
                  >
                    View History
                  </CustomText>
                </TouchableOpacity>
              </View>

              {/* Past Pickups Cards */}
              <View style={styles.pastListContainer}>
                {pastPickups.map(item => (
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
          )}

          {/* CANCELLED PICKUPS SECTION */}
          {showCancelled && cancelledPickups.length > 0 && (
            <View style={styles.sectionContainer}>
              <View style={styles.cancelledSectionHeader}>
                <CustomText
                  fontFamily="plusBold"
                  fontSize={11}
                  color={COLORS.secondaryText}
                  style={styles.sectionTitle}
                >
                  CANCELLED PICKUPS
                </CustomText>
              </View>

              {/* Cancelled Pickups Cards */}
              <View style={styles.cancelledListContainer}>
                {cancelledPickups.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.8}
                    style={styles.cancelledPickupCard}
                    onPress={() =>
                      navigation.navigate('pickupDetails', {
                        pickupData: {
                          id: item.id,
                          status: 'Cancelled',
                          isCancelled: true,
                        },
                      })
                    }
                  >
                    {/* Top Row: ID, Date & Cancelled Pill Badge */}
                    <View style={styles.activeCardHeader}>
                      <View style={styles.activeCardLeftInfo}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={12}
                          color={COLORS.primaryText}
                        >
                          {item.displayId}
                        </CustomText>
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={9}
                          color={COLORS.secondaryText}
                          style={styles.collectorAcceptedText}
                        >
                          {item.date}
                        </CustomText>
                      </View>

                      {/* Cancelled Badge */}
                      <View style={styles.cancelledBadge}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={9}
                          color={COLORS.accentRed}
                        >
                          Cancelled
                        </CustomText>
                      </View>
                    </View>

                    {/* Waste Item Detail */}
                    <CustomText
                      fontFamily="plusMedium"
                      fontSize={10}
                      color={COLORS.secondaryText}
                      style={styles.itemDetailText}
                    >
                      {item.details}
                    </CustomText>

                    {/* Thin Divider */}
                    <View style={styles.cancelledDivider} />

                    {/* Bottom Footer Row: Reason */}
                    <View style={styles.cancelledFooterRow}>
                      <CustomText
                        fontFamily="plusRegular"
                        fontSize={10}
                        color={COLORS.secondaryText}
                      >
                        {item.reason || 'Pickup cancelled'}
                      </CustomText>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Screen Header & Filter Pills (Fixed above swipeable pager) */}
      <View style={styles.topFixedContainer}>
        <View style={styles.headerContainer}>
          <CustomText fontFamily="plusBold" fontSize={19} color={COLORS.black}>
            My Pickups
          </CustomText>
          <CustomText
            fontFamily="plusRegular"
            fontSize={10}
            color={COLORS.secondaryText}
            style={styles.headerSubtitle}
          >
            Track your active and past pickups.
          </CustomText>
        </View>

        <ScrollView
          ref={tabsScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TABS.map((tab, index) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => handleSelectFilter(tab.id, index)}
                style={[
                  styles.filterPill,
                  isSelected
                    ? styles.filterPillActive
                    : styles.filterPillInactive,
                ]}
              >
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={10}
                  color={isSelected ? COLORS.white : COLORS.secondaryText}
                >
                  {tab.label}
                </CustomText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Horizontal Swipeable Pager */}
      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handlePagerScroll}
        onScrollBeginDrag={handlePagerScrollBeginDrag}
        onMomentumScrollEnd={handlePagerMomentumEnd}
        style={styles.pager}
        onLayout={e => {
          const width = e.nativeEvent.layout.width;
          if (width > 0 && Math.abs(width - windowWidth) > 1) {
            setMeasuredWidth(width);
            // keep the selected page in view after a resize
            const index = Math.max(
              0,
              FILTER_LABELS.findIndex(tab => tab.id === selectedFilter),
            );
            requestAnimationFrame(() =>
              pagerRef.current?.scrollTo({ x: index * width, animated: false }),
            );
          }
        }}
      >
        {FILTER_TABS.map(tab => renderFilterPage(tab.id))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Pickups;

const styles = StyleSheet.create({
  stateText: {
    marginTop: verticalScale(24),
    textAlign: 'center',
  },
  loaderSpacing: {
    marginTop: verticalScale(24),
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topFixedContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
    backgroundColor: COLORS.white,
  },
  pager: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
  },
  pageScrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(2),
  },
  headerContainer: {
    marginBottom: verticalScale(14),
  },
  headerSubtitle: {
    marginTop: verticalScale(4),
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    paddingBottom: verticalScale(15),
  },
  filterPill: {
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(8),
    borderRadius: verticalScale(100),
  },
  filterPillActive: {
    backgroundColor: COLORS.black,
  },
  filterPillInactive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  sectionContainer: {
    marginBottom: verticalScale(22),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  activeListContainer: {
    marginTop: verticalScale(10),
    gap: verticalScale(12),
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
  collectorAcceptedText: {
    marginTop: verticalScale(2),
  },
  itemDetailText: {
    marginTop: verticalScale(6),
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
    marginTop: verticalScale(16),
  },
  collectorLeft: {
    flex: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    marginRight: horizontalScale(8),
  },
  collectorAvatar: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(18),
    backgroundColor: COLORS.border,
  },
  collectorTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  callButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pastSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  pastListContainer: {
    gap: verticalScale(12),
  },
  cancelledSectionHeader: {
    marginBottom: verticalScale(10),
  },
  cancelledListContainer: {
    gap: verticalScale(12),
  },
  cancelledPickupCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(18),
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: horizontalScale(16),
    shadowColor: '#0F172A',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 6,
  },
  cancelledBadge: {
    backgroundColor: COLORS.fadeRed,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 16,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  cancelledDivider: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginTop: verticalScale(12),
    marginBottom: verticalScale(10),
  },
  cancelledFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

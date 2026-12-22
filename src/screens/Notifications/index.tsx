import React, { FC, useEffect } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { useAppSelector } from '../../Redux/store';
import { useCollectorAllPickups } from '../../Services/Apis/collector/getCollectorPickupsApi';
import { useUserOrders } from '../../Services/Apis/orders/getUserOrdersApi';
import {
  NotificationItem,
  NotificationType,
  syncNotificationsFromOrders,
  useNotifications,
} from '../../Services/NotificationService';
import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../Services/useRefreshOnFocus';
import { NotificationsScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

export type { NotificationItem, NotificationType };

/**
 * Type-based icon mapping.
 * Currently mapped to ICONS.notificationIcon as requested.
 * Update this map whenever dedicated SVGs are added for each type.
 */
export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, any> = {
  payment_received: ICONS.notificationIcon,
  request_accepted: ICONS.notificationIcon,
  pickup_scheduled: ICONS.notificationIcon,
  pickup_completed: ICONS.notificationIcon,
  general: ICONS.notificationIcon,
};

const isMongoObjectId = (value?: string) =>
  !!value && /^[a-f\d]{24}$/i.test(value);

const Notifications: FC<NotificationsScreenProps> = ({ navigation, route }) => {
  const storeRole = useAppSelector(state => state.user.role);
  const role = route.params?.role ?? storeRole;

  const userOrdersQuery = useUserOrders();
  const collectorPickupsQuery = useCollectorAllPickups();
  const activeQuery =
    role === 'collector' ? collectorPickupsQuery : userOrdersQuery;

  useRefreshOnFocus(activeQuery.refetch);
  const pullToRefresh = usePullToRefresh(activeQuery.refetch);

  useEffect(() => {
    if (activeQuery.data) {
      syncNotificationsFromOrders(activeQuery.data, role);
    }
  }, [activeQuery.data, role]);

  const { notifications, hasUnread, markAsRead, markAllAsRead } =
    useNotifications();

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  const handleNotificationPress = (item: NotificationItem) => {
    // Mark as read to remove unread dot from notifications and home screen
    markAsRead(item.id);

    const targetOrderId =
      item.orderId || (isMongoObjectId(item.id) ? item.id : undefined);
    if (!targetOrderId) {
      return;
    }

    if (role === 'collector') {
      if (
        item.eventKey === 'COMPLETED' ||
        item.type === 'pickup_completed' ||
        item.type === 'payment_received'
      ) {
        navigation.navigate('collectorJobDetails', {
          jobData: {
            id: targetOrderId,
            date: item.date,
          },
        });
        return;
      }

      navigation.navigate('collectorRequestDetails', {
        request: { id: targetOrderId },
      });
      return;
    }

    navigation.navigate('pickupDetails', {
      pickupData: {
        id: targetOrderId,
        date: item.date,
      },
    });
  };

  const newNotifications = notifications.filter(item => item.section === 'new');
  const earlierNotifications = notifications.filter(
    item => item.section === 'earlier',
  );

  const renderCard = (item: NotificationItem) => {
    const IconComponent =
      NOTIFICATION_TYPE_ICONS[item.type] ||
      ICONS.notificationIcon ||
      ICONS.notification;

    return (
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.8}
        onPress={() => handleNotificationPress(item)}
        style={styles.card}
      >
        <View style={styles.cardRow}>
          {/* Notification Icon */}
          <View style={styles.iconContainer}>
            <CustomIcon
              Icon={IconComponent}
              width={verticalScale(37)}
              height={verticalScale(37)}
            />
          </View>

          {/* Text Content */}
          <View style={styles.contentContainer}>
            {/* Title & Unread Indicator */}
            <View style={styles.titleRow}>
              <CustomText
                fontFamily="plusBold"
                fontSize={14}
                color={COLORS.darkblue}
                style={styles.cardTitle}
              >
                {item.title}
              </CustomText>
              {!item.isRead && <View style={styles.unreadDot} />}
            </View>

            {/* Message Body */}
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
              lineHeight={16}
              style={styles.cardMessage}
            >
              {item.message}
            </CustomText>

            {/* Timestamp */}
            <View style={styles.dateContainer}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.secondaryText}
              >
                {item.date}
              </CustomText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const isEmpty = notifications.length === 0;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* Header Bar */}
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
          Notifications
        </CustomText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isEmpty && styles.emptyScrollContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
            colors={[COLORS.primaryBlue]}
            tintColor={COLORS.primaryBlue}
          />
        }
      >
        {isEmpty && activeQuery.isLoading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator color={COLORS.primaryBlue} />
          </View>
        )}

        {isEmpty && !activeQuery.isLoading && (
          <View style={styles.stateContainer}>
            <View style={styles.emptyIconWrapper}>
              <CustomIcon
                Icon={ICONS.notificationIcon}
                width={verticalScale(40)}
                height={verticalScale(40)}
              />
            </View>
            <CustomText
              fontFamily="plusBold"
              fontSize={16}
              color={COLORS.darkblue}
              style={styles.emptyTitle}
            >
              No notifications yet
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={12}
              color={COLORS.secondaryText}
              lineHeight={18}
              style={styles.emptySubtitle}
            >
              {activeQuery.isError
                ? 'Could not load notifications. Pull down to retry.'
                : 'Updates about your pickups and payments will show up here.'}
            </CustomText>
          </View>
        )}

        {/* NEW Section */}
        {newNotifications.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <CustomText
                fontFamily="plusBold"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.sectionTitle}
              >
                NEW
              </CustomText>

              {hasUnread && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleMarkAllAsRead}
                  hitSlop={8}
                >
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={12}
                    color={COLORS.primaryBlue}
                  >
                    Mark all as read
                  </CustomText>
                </TouchableOpacity>
              )}
            </View>

            {newNotifications.map(renderCard)}
          </View>
        )}

        {/* EARLIER Section */}
        {earlierNotifications.length > 0 && (
          <View style={[styles.section, styles.earlierSection]}>
            <CustomText
              fontFamily="plusBold"
              fontSize={12}
              color={COLORS.secondaryText}
              style={[styles.sectionTitle, styles.earlierSectionTitle]}
            >
              EARLIER
            </CustomText>

            {earlierNotifications.map(renderCard)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Notifications;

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
  emptyScrollContent: {
    flexGrow: 1,
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(24),
    paddingBottom: verticalScale(48),
  },
  emptyIconWrapper: {
    marginBottom: verticalScale(14),
    opacity: 0.9,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
    marginTop: verticalScale(6),
  },
  section: {
    marginBottom: verticalScale(8),
  },
  earlierSection: {
    marginTop: verticalScale(8),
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
  earlierSectionTitle: {
    marginBottom: verticalScale(12),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: horizontalScale(14),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(12),
    marginBottom: verticalScale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    marginRight: horizontalScale(12),
    marginTop: verticalScale(1),
  },
  contentContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    flex: 1,
  },
  unreadDot: {
    width: horizontalScale(8),
    height: horizontalScale(8),
    borderRadius: horizontalScale(4),
    backgroundColor: COLORS.primaryBlue,
  },
  cardMessage: {
    marginTop: verticalScale(4),
  },
  dateContainer: {
    alignItems: 'flex-end',
    marginTop: verticalScale(6),
  },
});

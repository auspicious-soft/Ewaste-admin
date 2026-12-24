import React, { FC, useMemo } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import PickupCard from '../../Components/PickupCard';
import { useUserOrders } from '../../Services/Apis/orders/getUserOrdersApi';
import { groupOrdersByMonth } from '../../Services/Apis/orders/types';
import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../Services/useRefreshOnFocus';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import LinearGradient from 'react-native-linear-gradient';

const History: FC = () => {
  const ordersQuery = useUserOrders('COMPLETED');
  useRefreshOnFocus(ordersQuery.refetch);
  const pullToRefresh = usePullToRefresh(ordersQuery.refetch);

  const orders = useMemo(() => ordersQuery.data ?? [], [ordersQuery.data]);
  const sections = useMemo(() => groupOrdersByMonth(orders), [orders]);
  const totalAmount = orders.reduce((sum, o) => sum + (o.amount || 0), 0);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
          />
        }
      >
        {/* Top Header */}
        <View style={styles.header}>
          <CustomText
            fontFamily="plusBold"
            fontSize={22}
            color={COLORS.darkblue}
          >
            History
          </CustomText>
          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            Every pickup, and what you were paid.
          </CustomText>
        </View>

        <LinearGradient
          colors={[COLORS.gradientDarkBlue, COLORS.gradientRoyalBlue]}
          start={{ x: 1, y: 0 }}
          end={{ x: 1, y: 1.4 }}
          style={styles.summaryGradient}
        >
          <View style={styles.bannerCard}>
            {/* Gradient Background */}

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
              fontSize={12}
              color={COLORS.mutedText}
            >
              Total Amount Paid
            </CustomText>

            <CustomText
              fontFamily="plusBold"
              fontSize={36}
              color={COLORS.white}
              style={styles.totalAmountText}
            >
              {`₹ ${totalAmount.toLocaleString('en-IN')}`}
            </CustomText>

            {/* Completed Pickups Pill Badge */}
            <View style={styles.pickupsCountBadge}>
              <CustomIcon
                Icon={ICONS.wallet}
                width={verticalScale(16)}
                height={verticalScale(16)}
                style={styles.badgeWalletIcon}
              />
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.white}
              >
                {`From ${orders.length} completed ${
                  orders.length === 1 ? 'pickup' : 'pickups'
                }`}
              </CustomText>
            </View>
          </View>
        </LinearGradient>

        {ordersQuery.isLoading && (
          <ActivityIndicator color={COLORS.primaryBlue} />
        )}
        {!ordersQuery.isLoading && sections.length === 0 && (
          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.centerText}
          >
            {ordersQuery.isError
              ? 'Could not load your history. Pull to retry.'
              : 'Completed pickups will show up here.'}
          </CustomText>
        )}

        {/* Grouped Monthly Pickups Sections */}
        {sections.map((section, sectionIndex) => (
          <View key={section.month} style={styles.monthSection}>
            <CustomText
              fontFamily="plusBold"
              fontSize={12}
              color={COLORS.secondaryText}
              style={[
                styles.monthSectionTitle,
                sectionIndex === 0 && styles.firstMonthTitle,
              ]}
            >
              {section.month}
            </CustomText>

            <View style={styles.cardsList}>
              {section.items.map(item => (
                <PickupCard key={item.id} item={item} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default History;

const styles = StyleSheet.create({
  centerText: {
    textAlign: 'center',
  },
  summaryGradient: {
    borderRadius: horizontalScale(12),
    overflow: 'hidden',
    width: '100%',
    marginBottom: verticalScale(24),
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(100),
  },
  header: {
    marginBottom: verticalScale(16),
  },
  subtitle: {
    marginTop: verticalScale(4),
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
  totalAmountText: {
    marginTop: verticalScale(14),
    marginBottom: verticalScale(6),
  },
  pickupsCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white10,
    borderRadius: 999,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    gap: verticalScale(4),
  },
  badgeWalletIcon: {
    marginRight: horizontalScale(6),
  },
  monthSection: {
    marginBottom: verticalScale(18),
  },
  monthSectionTitle: {
    marginBottom: verticalScale(10),
    marginTop: verticalScale(6),
  },
  firstMonthTitle: {
    marginTop: verticalScale(0),
  },
  cardsList: {
    gap: verticalScale(12),
  },
});

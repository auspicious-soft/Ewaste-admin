import React, { FC, useMemo } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { CustomText } from '../../../Components/CustomText';
import PickupCard, { PickupCardData } from '../../../Components/PickupCard';
import { CollectorHistoryScreenProps } from '../../../Typings/route';
import { useCollectorPickups } from '../../../Services/Apis/collector/getCollectorPickupsApi';
import { groupOrdersByMonth } from '../../../Services/Apis/orders/types';
import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../../Services/useRefreshOnFocus';
import COLORS from '../../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../../Utilities/Metrics';

const CollectorHistory: FC<CollectorHistoryScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { orders, query } = useCollectorPickups('COMPLETED');
  useRefreshOnFocus(query.refetch);
  const pullToRefresh = usePullToRefresh(query.refetch);
  const sections = useMemo(() => groupOrdersByMonth(orders), [orders]);

  const handleOpenJobDetails = (item: PickupCardData) => {
    navigation.navigate('collectorJobDetails', { jobData: item });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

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
            Every pickup request that you accepted
          </CustomText>
        </View>

        {query.isLoading && (
          <ActivityIndicator
            color={COLORS.primaryBlue}
            style={styles.stateBlock}
          />
        )}
        {!query.isLoading && sections.length === 0 && (
          <CustomText
            fontFamily="plusMedium"
            fontSize={13}
            color={COLORS.secondaryText}
            style={styles.stateBlock}
          >
            {query.isError
              ? 'Could not load your history. Pull down to retry.'
              : 'Completed pickups will appear here.'}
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
                <PickupCard
                  key={item.id}
                  item={item}
                  showPlus={false}
                  onPress={() => handleOpenJobDetails(item)}
                  onPressDetails={() => handleOpenJobDetails(item)}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default CollectorHistory;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
  },
  header: {
    marginBottom: verticalScale(18),
  },
  subtitle: {
    marginTop: verticalScale(4),
  },
  monthSection: {
    marginBottom: verticalScale(18),
  },
  monthSectionTitle: {
    marginBottom: verticalScale(10),
    marginTop: verticalScale(6),
  },
  firstMonthTitle: {
    marginTop: 0,
  },
  stateBlock: {
    marginTop: verticalScale(40),
    textAlign: 'center',
  },
  cardsList: {
    gap: verticalScale(12),
  },
});

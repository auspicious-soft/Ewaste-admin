import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { FC } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgProps } from 'react-native-svg';

import ICONS from '../../Assets/Icons';
import { CollectorBottomStackParams } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { useResponsive } from '../../Utilities/Responsive';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';

type CollectorTabItem = {
  label: string;
  route: keyof CollectorBottomStackParams;
  icon: FC<SvgProps>;
  activeIcon: FC<SvgProps>;
  iconWidth: number;
  iconHeight: number;
};

const COLLECTOR_TABS: CollectorTabItem[] = [
  {
    label: 'Home',
    route: 'collectorHome',
    icon: ICONS.homeIcon,
    activeIcon: ICONS.homeActive,
    iconWidth: 22,
    iconHeight: 20,
  },
  {
    label: 'My Pickups',
    route: 'collectorMyPickups',
    icon: ICONS.pickupsIcon,
    activeIcon: ICONS.pickupsActive,
    iconWidth: 20,
    iconHeight: 20,
  },
  {
    label: 'History',
    route: 'collectorHistory',
    icon: ICONS.historyIcon,
    activeIcon: ICONS.historyActive,
    iconWidth: 20,
    iconHeight: 20,
  },
  {
    label: 'Profile',
    route: 'collectorProfile',
    icon: ICONS.profileIcon,
    activeIcon: ICONS.profileActive,
    iconWidth: 20,
    iconHeight: 20,
  },
];

const CollectorBottomTabBar: FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const currentRoute = state.routes[state.index]?.name;
  // Desktops use the side navigation (web/AppLayout.tsx)
  const { isDesktop } = useResponsive();

  const handleTabPress = (route: keyof CollectorBottomStackParams) => {
    if (currentRoute !== route) {
      navigation.navigate(route);
    }
  };

  const renderTab = (tab: CollectorTabItem) => {
    const isActive = currentRoute === tab.route;

    return (
      <TouchableOpacity
        key={tab.route}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={() => handleTabPress(tab.route)}
        style={styles.tabItem}
      >
        <CustomIcon
          Icon={isActive ? tab.activeIcon : tab.icon}
          width={tab.iconWidth}
          height={tab.iconHeight}
        />
        <CustomText
          fontFamily={isActive ? 'plusMedium' : 'plusRegular'}
          fontSize={10}
          color={isActive ? COLORS.white : COLORS.secondaryText}
        >
          {tab.label}
        </CustomText>
      </TouchableOpacity>
    );
  };

  if (isDesktop) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, verticalScale(12)) },
      ]}
    >
      <View style={styles.pill}>{COLLECTOR_TABS.map(renderTab)}</View>
    </View>
  );
};

export default CollectorBottomTabBar;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
  },
  pill: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: COLORS.black,
    borderRadius: horizontalScale(36),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(4),
  },
});

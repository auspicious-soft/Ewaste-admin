import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { FC } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgProps } from 'react-native-svg';

import ICONS from '../../Assets/Icons';
import { BottomStackParams } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { useResponsive } from '../../Utilities/Responsive';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';

type TabItem = {
  label: string;
  route: keyof BottomStackParams;
  icon: FC<SvgProps>;
  activeIcon: FC<SvgProps>;
  iconWidth: number;
  iconHeight: number;
};

const LEFT_TABS: TabItem[] = [
  {
    label: 'Home',
    route: 'home',
    icon: ICONS.homeIcon,
    activeIcon: ICONS.homeActive,
    iconWidth: 28,
    iconHeight: 22,
  },
  {
    label: 'Pickups',
    route: 'pickups',
    icon: ICONS.pickupsIcon,
    activeIcon: ICONS.pickupsActive,
    iconWidth: 28,
    iconHeight: 22,
  },
];

const RIGHT_TABS: TabItem[] = [
  {
    label: 'History',
    route: 'history',
    icon: ICONS.historyIcon,
    activeIcon: ICONS.historyActive,
    iconWidth: 28,
    iconHeight: 22,
  },
  {
    label: 'Profile',
    route: 'profile',
    icon: ICONS.profileIcon,
    activeIcon: ICONS.profileActive,
    iconWidth: 28,
    iconHeight: 22,
  },
];

const BottomTabBar: FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  const currentRoute = state.routes[state.index]?.name;
  // Desktops use the side navigation (web/AppLayout.tsx)
  const { isDesktop } = useResponsive();

  const handleTabPress = (route: keyof BottomStackParams) => {
    if (currentRoute !== route) {
      navigation.navigate(route);
    }
  };

  const handleCenterPress = () => {
    navigation.getParent()?.navigate('createPickup' as never);
  };

  const renderTab = (tab: TabItem) => {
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
          fontSize={11}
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
      <View style={styles.pill}>
        {LEFT_TABS.map(renderTab)}

        <View style={styles.centerSlot}>
          <TouchableOpacity
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Create pickup"
            onPress={handleCenterPress}
            style={styles.centerButton}
          >
            <CustomIcon
              Icon={ICONS.plusIcon}
              width={horizontalScale(56)}
              height={horizontalScale(56)}
            />
          </TouchableOpacity>
        </View>

        {RIGHT_TABS.map(renderTab)}
      </View>
    </View>
  );
};

export default BottomTabBar;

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
    // maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: COLORS.black,
    borderRadius: horizontalScale(36),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(2),
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButton: {
    marginTop: -verticalScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});

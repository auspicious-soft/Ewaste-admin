/**
 * Website layout around the app's navigators:
 *  - phones / small windows: the screens exactly as in the app (bottom tab bar);
 *  - desktops: a side navigation (the app's black tab bar, turned vertical) and each
 *    screen in a centred column, so the phone-designed screens read well on wide screens.
 * Also guards the logged-in areas, since on the web any page can be opened by URL.
 */
import React, { ComponentType, useEffect, useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';

import ICONS from '../Assets/Icons';
import IMAGES from '../Assets/Images';
import CustomIcon from '../Components/CustomIcon';
import { CustomText } from '../Components/CustomText';
import UserAvatar from '../Components/UserAvatar';
import { useAppSelector } from '../Redux/store';
import type { UserRole } from '../Redux/userSlice';
import { navigationRef } from '../Services/NavigationService';
import { useNotifications } from '../Services/NotificationService';
import COLORS from '../Utilities/Colors';
import { CONTENT_WIDTH, useResponsive } from '../Utilities/Responsive';
import { getUserFullName, getUserInitials } from '../Utilities/UserHelpers';
import { horizontalScale, verticalScale } from '../Utilities/Metrics';
import { setSidebarInset } from '../Utilities/ModalLayout';

export const PAGE_BACKGROUND = '#F1F5F9';
const SIDEBAR_WIDTH = 264;

// ---------------------------------------------------------------------------
// Screen frames
// ---------------------------------------------------------------------------

export type FrameVariant = keyof typeof CONTENT_WIDTH | 'full';

/**
 * Wraps a screen so that on desktops it sits in a centred column of the given width.
 * On phones the screen renders unchanged.
 */
export function withFrame<P extends object>(
  Screen: ComponentType<P>,
  variant: FrameVariant = 'narrow',
) {
  const Framed = (rawProps: P) => {
    const { isDesktop, isTablet } = useResponsive();
    const navigation = useSafeGoBack((rawProps as any).navigation);
    const props = navigation ? ({ ...rawProps, navigation } as P) : rawProps;
    if (variant === 'full' || !isTablet) {
      return <Screen {...props} />;
    }
    return (
      <View style={styles.frameOuter}>
        <View
          style={[
            styles.frameInner,
            { maxWidth: CONTENT_WIDTH[variant] },
            isDesktop && styles.frameInnerDesktop,
          ]}
        >
          <Screen {...props} />
        </View>
      </View>
    );
  };
  Framed.displayName = `Framed(${Screen.displayName || Screen.name || 'Screen'})`;
  return Framed;
}

/**
 * On the web a screen can be the first page loaded (refresh, shared link), so there may be
 * nothing to go back to. goBack then lands on the visitor's home instead of doing nothing.
 */
const useSafeGoBack = (navigation: any) => {
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  const role = useAppSelector(state => state.user.role);
  return useMemo(() => {
    if (!navigation) {
      return navigation;
    }
    return new Proxy(navigation, {
      get(target, key, receiver) {
        if (key === 'goBack') {
          return () => {
            if (target.canGoBack()) {
              target.goBack();
              return;
            }
            const fallback = isAuthenticated ? homeRouteFor(role) : { name: 'intro' };
            navigationRef.dispatch(
              CommonActions.reset({ index: 0, routes: [fallback as any] }),
            );
          };
        }
        return Reflect.get(target, key, receiver);
      },
    });
  }, [navigation, isAuthenticated, role]);
};

// ---------------------------------------------------------------------------
// Guards
// ---------------------------------------------------------------------------

const resetTo = (route: any) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.reset({ index: 0, routes: [route] }));
  }
};

export const homeRouteFor = (role: UserRole) =>
  role === 'collector'
    ? {
        name: 'collectorStack',
        params: { screen: 'collectorTabs', params: { screen: 'collectorHome' } },
      }
    : { name: 'mainStack', params: { screen: 'tabs', params: { screen: 'home' } } };

/** Sends visitors who are not logged in (or are logged in with the other role) away. */
const useAreaGuard = (area: UserRole) => {
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  const role = useAppSelector(state => state.user.role);
  const allowed = isAuthenticated && role === area;

  useEffect(() => {
    if (allowed) {
      return;
    }
    // Let the navigator mount first: reset is ignored while it is still building
    const timer = setTimeout(() => {
      resetTo(
        isAuthenticated
          ? homeRouteFor(role)
          : { name: 'authStack', params: { screen: 'signIn', params: { role: area } } },
      );
    }, 0);
    return () => clearTimeout(timer);
  }, [allowed, area, isAuthenticated, role]);

  return allowed;
};

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

type NavItem = {
  label: string;
  /** Tab route inside the tabs navigator. */
  route: string;
  icon: any;
  activeIcon: any;
};

const USER_ITEMS: NavItem[] = [
  { label: 'Home', route: 'home', icon: ICONS.homeIcon, activeIcon: ICONS.homeActive },
  { label: 'Pickups', route: 'pickups', icon: ICONS.pickupsIcon, activeIcon: ICONS.pickupsActive },
  { label: 'History', route: 'history', icon: ICONS.historyIcon, activeIcon: ICONS.historyActive },
  { label: 'Profile', route: 'profile', icon: ICONS.profileIcon, activeIcon: ICONS.profileActive },
];

const COLLECTOR_ITEMS: NavItem[] = [
  { label: 'Home', route: 'collectorHome', icon: ICONS.homeIcon, activeIcon: ICONS.homeActive },
  { label: 'My Pickups', route: 'collectorMyPickups', icon: ICONS.pickupsIcon, activeIcon: ICONS.pickupsActive },
  { label: 'History', route: 'collectorHistory', icon: ICONS.historyIcon, activeIcon: ICONS.historyActive },
  { label: 'Profile', route: 'collectorProfile', icon: ICONS.profileIcon, activeIcon: ICONS.profileActive },
];

/** Which tab the stack is showing (null when a pushed screen is on top). */
const getActiveTab = (state: any, tabsRoute: string, defaultTab: string) => {
  const top = state?.routes?.[state.index ?? 0];
  if (!top || top.name !== tabsRoute) {
    return null;
  }
  const nested = top.state;
  if (nested?.routes) {
    return nested.routes[nested.index ?? 0]?.name ?? defaultTab;
  }
  return top.params?.screen ?? defaultTab;
};

type SidebarProps = {
  area: UserRole;
  state: any;
  navigation: any;
};

const Sidebar = ({ area, state, navigation }: SidebarProps) => {
  const user = useAppSelector(s => s.user.user);
  const { hasUnread } = useNotifications();
  const isCollector = area === 'collector';
  const tabsRoute = isCollector ? 'collectorTabs' : 'tabs';
  const items = isCollector ? COLLECTOR_ITEMS : USER_ITEMS;
  const activeTab = getActiveTab(state, tabsRoute, items[0].route);

  // Lets modals centre themselves in the main area, beside this sidebar
  useEffect(() => {
    setSidebarInset(SIDEBAR_WIDTH);
    return () => setSidebarInset(0);
  }, []);

  const goToTab = (route: string) =>
    navigation.navigate(tabsRoute, { screen: route });

  return (
    <View style={styles.sidebar}>
      <Pressable style={styles.brand} onPress={() => goToTab(items[0].route)}>
        <View style={{ gap: 6 }}>
          <Image source={IMAGES.BrandLogo} style={styles.brandIcon} resizeMode="contain" accessibilityLabel="Ekovia" />
          <CustomText fontFamily="plusMedium" fontSize={10} color={COLORS.mutedText}>
            {isCollector ? 'Collector Portal' : 'E-Waste Collection'}
          </CustomText>
        </View>
      </Pressable>

      {!isCollector && (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('createPickup')}
          style={({ hovered }: any) => [styles.ctaButton, hovered && styles.ctaHovered]}
        >
          <CustomText fontFamily="plusBold" fontSize={20} color={COLORS.white} style={{marginBottom: verticalScale(5)}}>
            +
          </CustomText>

          <CustomText fontFamily="plusSemiBold" fontSize={14} color={COLORS.white}>
            Schedule Pickup
          </CustomText>
        </Pressable>
      )}

      <ScrollView style={styles.navList} contentContainerStyle={styles.navListContent}>
        {items.map(item => {
          const isActive = activeTab === item.route;
          return (
            <Pressable
              key={item.route}
              accessibilityRole="link"
              accessibilityState={{ selected: isActive }}
              onPress={() => goToTab(item.route)}
              style={({ hovered }: any) => [
                styles.navItem,
                hovered && !isActive && styles.navItemHovered,
                isActive && styles.navItemActive,
              ]}
            >
              <CustomIcon Icon={isActive ? item.activeIcon : item.icon} width={22} height={20} />
              <CustomText
                fontFamily={isActive ? 'plusSemiBold' : 'plusMedium'}
                fontSize={14}
                color={isActive ? COLORS.white : COLORS.mutedText}
              >
                {item.label}
              </CustomText>
            </Pressable>
          );
        })}

        <View style={styles.navDivider} />

        <Pressable
          onPress={() => navigation.navigate('notifications', { role: area })}
          style={({ hovered }: any) => [styles.navItem, hovered && styles.navItemHovered]}
        >
          {/* The app's notification / help glyphs are dark: show them on a light chip */}
          <View style={styles.iconChip}>
            <CustomIcon Icon={ICONS.notification} width={14} height={14} />
            {hasUnread && <View style={styles.unreadDot} />}
          </View>
          <CustomText fontFamily="plusMedium" fontSize={14} color={COLORS.mutedText}>
            Notifications
          </CustomText>
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('helpSupport', { role: area })}
          style={({ hovered }: any) => [styles.navItem, hovered && styles.navItemHovered]}
        >
          <View style={styles.iconChip}>
            <CustomIcon Icon={ICONS.helpsupport} width={22} height={22} />
          </View>
          <CustomText fontFamily="plusMedium" fontSize={14} color={COLORS.mutedText}>
            Help & Support
          </CustomText>
        </Pressable>
      </ScrollView>

      <Pressable
        style={({ hovered }: any) => [styles.userCard, hovered && styles.navItemHovered]}
        onPress={() => goToTab(items[items.length - 1].route)}
      >
        <UserAvatar
          avatar={user?.avatar}
          initials={getUserInitials(user, area)}
          onPress={() => goToTab(items[items.length - 1].route)}
          size={38}
        />
        <View style={styles.userText}>
          <CustomText fontFamily="plusSemiBold" fontSize={13} color={COLORS.white} numberOfLines={1}>
            {getUserFullName(user, area)}
          </CustomText>
          <CustomText fontFamily="plusRegular" fontSize={11} color={COLORS.mutedText} numberOfLines={1}>
            {user?.mobileNumber ? `${user.countryCode} ${user.mobileNumber}` : 'View profile'}
          </CustomText>
        </View>
      </Pressable>
    </View>
  );
};

// ---------------------------------------------------------------------------
// Navigator layouts
// ---------------------------------------------------------------------------

type LayoutArgs = { children: React.ReactNode; state: any; navigation: any };

const AreaLayout = ({ area, children, state, navigation }: LayoutArgs & { area: UserRole }) => {
  const { isDesktop } = useResponsive();
  const allowed = useAreaGuard(area);

  if (!allowed) {
    return <View style={styles.blank} />;
  }

  return (
    <View style={styles.appRoot}>
      {isDesktop && <Sidebar area={area} state={state} navigation={navigation} />}
      <View style={styles.appContent}>{children}</View>
    </View>
  );
};

/** `layout` of the customer stack. */
export const userAreaLayout = (args: LayoutArgs) => <AreaLayout area="user" {...args} />;

/** `layout` of the collector stack. */
export const collectorAreaLayout = (args: LayoutArgs) => (
  <AreaLayout area="collector" {...args} />
);

/** Screens of the login flow that a logged-in visitor does not need. */
const LOGGED_OUT_ONLY = ['onboarding', 'signIn'];

/**
 * `layout` of the login flow: on desktops a brand panel on the left and the screen
 * in a phone-width column. A logged-in visitor who opens /login goes to their home.
 */
const AuthLayout = ({ children, state }: LayoutArgs) => {
  const { isDesktop } = useResponsive();
  const isAuthenticated = useAppSelector(s => s.user.isAuthenticated);
  const role = useAppSelector(s => s.user.role);

  // Only checked when the flow opens: during OTP login the session is created here
  // and the OTP screen moves on by itself.
  useEffect(() => {
    const top = state?.routes?.[state.index ?? 0]?.name;
    if (isAuthenticated && LOGGED_OUT_ONLY.includes(top)) {
      const timer = setTimeout(() => resetTo(homeRouteFor(role)), 0);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isDesktop) {
    return <>{children}</>;
  }

  return (
    <View style={styles.authRoot}>
      <View style={styles.authBrand}>
        <View style={styles.authBrandContent}>
          <View style={styles.authLogoRow}>
            <Image source={IMAGES.BrandLogo} style={styles.authLogo} resizeMode="contain" accessibilityLabel="Ekovia" />
          </View>
          <View>
            <CustomText fontFamily="plusBold" fontSize={34} color={COLORS.white} style={styles.authHeadline}>
              Turn your old electronics into instant cash.
            </CustomText>
            <CustomText fontFamily="plusRegular" fontSize={15} color={COLORS.mutedText} style={styles.authSub}>
              Schedule a doorstep pickup, get paid on the spot and recycle responsibly.
            </CustomText>
          </View>
          <CustomText fontFamily="plusRegular" fontSize={12} color={COLORS.secondaryText}>
            © {new Date().getFullYear()} Ekovia · E-Waste Collection
          </CustomText>
        </View>
      </View>
      <View style={styles.authPane}>
        <View style={styles.authColumn}>{children}</View>
      </View>
    </View>
  );
};

export const authLayout = (args: LayoutArgs) => <AuthLayout {...args} />;

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: COLORS.white },
  frameOuter: {
    flex: 1,
    backgroundColor: PAGE_BACKGROUND,
    alignItems: 'center',
  },
  frameInner: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  frameInnerDesktop: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
  },
  appRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: PAGE_BACKGROUND,
  },
  appContent: {
    flex: 1,
    minWidth: 0,
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: COLORS.black,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    marginBottom: 28,
  },
  // e-wasteLogo.png is 644x200
  brandIcon: { width: 129, height: 40 },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(4),
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.primaryBlue,
    marginBottom: 20,
  },
  ctaHovered: { backgroundColor: COLORS.lightBlue },
  navList: { flex: 1 },
  navListContent: { gap: 4 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  navItemHovered: { backgroundColor: 'rgba(255,255,255,0.06)' },
  navItemActive: { backgroundColor: 'rgba(255,255,255,0.12)' },
  iconChip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primaryBlue,
    borderWidth: 1.5,
    borderColor: COLORS.black,
  },
  navDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 12,
    marginHorizontal: 8,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  userText: { flex: 1, minWidth: 0 },
  authRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: PAGE_BACKGROUND,
  },
  authBrand: {
    flex: 1,
    backgroundColor: COLORS.black,
    backgroundImage:
      'radial-gradient(circle at 85% 90%, rgba(37,99,235,0.35), transparent 45%), radial-gradient(circle at 10% 10%, rgba(37,99,235,0.18), transparent 40%)',
    overflow: 'hidden',
  } as any,
  authBrandContent: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 48,
    maxWidth: 620,
  },
  authLogoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  authLogo: { width: 142, height: 44 },
  authHeadline: { lineHeight: 44, marginBottom: 14 },
  authSub: { lineHeight: 24, maxWidth: 440 },
  authPane: {
    width: '46%',
    minWidth: 480,
    maxWidth: 640,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  authColumn: {
    width: 440,
    height: '100%',
    maxHeight: 900,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    boxShadow: '0 20px 60px rgba(15, 23, 42, 0.12)',
  } as any,
});

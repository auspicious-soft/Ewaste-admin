/**
 * Website intro (the root URL "/"): what Revolt is, how a pickup works, what can be
 * recycled, and the way into the app for customers and collectors.
 */
import React, { FC, useRef } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextProps,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import FONTS from '../../Assets/Fonts';
import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { useAppSelector } from '../../Redux/store';
import { CATEGORY_META } from '../../Services/Apis/orders/types';
import type { RootStackParams } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { useResponsive } from '../../Utilities/Responsive';

type IntroProps = NativeStackScreenProps<RootStackParams, 'intro'>;

type Weight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';
const WEIGHT_FONT: Record<Weight, string> = {
  regular: FONTS.plusRegular,
  medium: FONTS.plusMedium,
  semibold: FONTS.plusSemiBold,
  bold: FONTS.plusBold,
  extrabold: FONTS.plusExtraBold,
};

/** Text with exact web sizes (the app's CustomText scales for phones). */
const T = ({
  size = 16,
  weight = 'regular',
  color = COLORS.primaryText,
  lh,
  style,
  ...rest
}: TextProps & { size?: number; weight?: Weight; color?: string; lh?: number }) => (
  <Text
    {...rest}
    style={[
      { fontFamily: WEIGHT_FONT[weight], fontSize: size, color },
      lh ? { lineHeight: lh } : null,
      style,
    ]}
  />
);

const STEPS = [
  {
    n: '01',
    title: 'Choose your e-waste',
    text: 'Pick the categories, set quantities and add a photo or two of your old devices.',
    Icon: ICONS.addPicture,
  },
  {
    n: '02',
    title: 'Pick a pickup slot',
    text: 'Select your address and a two-hour slot that suits you. Booking takes under 2 minutes.',
    Icon: ICONS.clock,
  },
  {
    n: '03',
    title: 'Get paid at your door',
    text: 'A verified collector arrives, checks the items and pays you on the spot in cash or UPI.',
    Icon: ICONS.wallet,
    onBlue: true,
  },
];

const BENEFITS = [
  {
    title: 'Doorstep pickup',
    text: 'No drop-off points, no queues. We come to your home at the time you choose.',
    Icon: ICONS.location,
  },
  {
    title: 'Instant payment',
    text: 'Get paid at pickup, in cash or UPI. Every payment shows up in your history.',
    Icon: ICONS.wallet,
    onBlue: true,
  },
  {
    title: 'Live tracking',
    text: 'Follow every request from booked to collector assigned to picked up & paid.',
    Icon: ICONS.blueNavigation,
  },
  {
    title: 'Responsible recycling',
    text: 'Devices go to proper recycling instead of landfills, keeping toxic materials out of the soil.',
    Icon: ICONS.greencheckcircle,
  },
];

const Intro: FC<IntroProps> = ({ navigation }) => {
  const { width, isDesktop, isTablet } = useResponsive();
  const isAuthenticated = useAppSelector(state => state.user.isAuthenticated);
  const role = useAppSelector(state => state.user.role);
  const scrollRef = useRef<any>(null);
  const sectionY = useRef<Record<string, number>>({});

  const pad = isDesktop ? 64 : isTablet ? 40 : 20;
  const heroTitleSize = width >= 1200 ? 60 : isDesktop ? 52 : isTablet ? 44 : 34;

  const goToDashboard = () => {
    if (role === 'collector') {
      navigation.navigate('collectorStack', {
        screen: 'collectorTabs',
        params: { screen: 'collectorHome' },
      });
    } else {
      navigation.navigate('mainStack', {
        screen: 'tabs',
        params: { screen: 'home' },
      });
    }
  };

  const handleSchedule = () => {
    if (!isAuthenticated) {
      navigation.navigate('authStack', { screen: 'signIn', params: { role: 'user' } });
    } else if (role === 'collector') {
      goToDashboard();
    } else {
      navigation.navigate('mainStack', { screen: 'createPickup' });
    }
  };

  const handleLogin = () => {
    if (isAuthenticated) {
      goToDashboard();
    } else {
      navigation.navigate('authStack', { screen: 'signIn', params: { role: 'user' } });
    }
  };

  const handleCollector = () => {
    if (isAuthenticated && role === 'collector') {
      goToDashboard();
    } else {
      navigation.navigate('authStack', {
        screen: 'signIn',
        params: { role: 'collector' },
      });
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      goToDashboard();
    } else {
      navigation.navigate('authStack', { screen: 'onboarding' });
    }
  };

  const openLegal = (initialTab: 'terms' | 'privacy') =>
    navigation.navigate('authStack', {
      screen: 'termsPrivacy',
      params: { initialTab },
    });

  const scrollTo = (key: string) =>
    scrollRef.current?.scrollTo({ y: Math.max((sectionY.current[key] ?? 0) - 72, 0), animated: true });

  const trackSection = (key: string) => (e: any) => {
    sectionY.current[key] = e.nativeEvent.layout.y;
  };

  const container = [styles.container, { paddingHorizontal: pad }];

  return (
    <View style={styles.page}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <View style={[container, styles.navInner]}>
          <Pressable style={styles.logoRow} onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}>
            <Image source={IMAGES.AppIcon} style={styles.logo} accessibilityLabel="Revolt" />
            <T size={22} weight="bold" color={COLORS.white}>
              Revolt
            </T>
          </Pressable>

          {isDesktop && (
            <View style={styles.navLinks}>
              {[
                ['how', 'How it works'],
                ['collect', 'What we collect'],
                ['why', 'Why Revolt'],
                ['collectors', 'For collectors'],
              ].map(([key, label]) => (
                <Pressable key={key} onPress={() => scrollTo(key)} accessibilityRole="link">
                  {({ hovered }: any) => (
                    <T size={14} weight="medium" color={hovered ? COLORS.white : COLORS.mutedText}>
                      {label}
                    </T>
                  )}
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.navActions}>
            {isTablet && (
              <Pressable onPress={handleLogin} accessibilityRole="button" style={styles.navGhost}>
                <T size={14} weight="semibold" color={COLORS.white}>
                  {isAuthenticated ? 'Dashboard' : 'Login'}
                </T>
              </Pressable>
            )}
            <Pressable
              onPress={isTablet ? handleSchedule : handleLogin}
              accessibilityRole="button"
              style={({ hovered }: any) => [styles.navCta, hovered && styles.ctaHover]}
            >
              <T size={14} weight="semibold" color={COLORS.white}>
                {isTablet ? 'Schedule a Pickup' : isAuthenticated ? 'Dashboard' : 'Login'}
              </T>
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Hero */}
        <View style={styles.hero}>
          <View
            style={[
              container,
              styles.heroInner,
              { flexDirection: isDesktop ? 'row' : 'column', paddingTop: isDesktop ? 72 : 40 },
            ]}
          >
            <View style={[styles.heroCopy, isDesktop && styles.heroCopyDesktop]}>
              <View style={styles.badge}>
                <View style={styles.badgeDot} />
                <T size={12} weight="semibold" color="#93C5FD">
                  Doorstep e-waste pickup
                </T>
              </View>
              <T
                size={heroTitleSize}
                weight="extrabold"
                color={COLORS.white}
                lh={heroTitleSize * 1.12}
                style={styles.heroTitle}
                accessibilityRole="header"
              >
                Old tech.{'\n'}
                <T size={heroTitleSize} weight="extrabold" color="#60A5FA">
                  Instant cash.
                </T>
              </T>
              <T size={isTablet ? 18 : 16} color={COLORS.mutedText} lh={isTablet ? 30 : 26} style={styles.heroText}>
                Old phones, laptops and circuit boards are worth cash. Book a doorstep pickup in
                under 2 minutes and get paid at pickup, in cash or UPI.
              </T>
              <View style={[styles.heroActions, !isTablet && styles.heroActionsStacked]}>
                <Pressable
                  onPress={handleSchedule}
                  accessibilityRole="button"
                  style={({ hovered }: any) => [styles.primaryBtn, hovered && styles.ctaHover]}
                >
                  <T size={16} weight="semibold" color={COLORS.white}>
                    Schedule a Pickup
                  </T>
                  <CustomIcon Icon={ICONS.arrowRight} width={18} height={18} />
                </Pressable>
                <Pressable
                  onPress={handleGetStarted}
                  accessibilityRole="button"
                  style={({ hovered }: any) => [styles.secondaryBtn, hovered && styles.secondaryHover]}
                >
                  <T size={16} weight="semibold" color={COLORS.white}>
                    {isAuthenticated ? 'Go to Dashboard' : 'See how it works'}
                  </T>
                </Pressable>
              </View>
              <View style={styles.heroPoints}>
                {['Free pickup', 'Paid on the spot', 'Verified collectors'].map(point => (
                  <View key={point} style={styles.heroPoint}>
                    <CustomIcon Icon={ICONS.blueRoundCheck} width={18} height={18} />
                    <T size={14} weight="medium" color="#CBD5E1">
                      {point}
                    </T>
                  </View>
                ))}
              </View>
            </View>

            {/* Phone mockup with the app's onboarding photo */}
            <View style={[styles.heroVisual, isDesktop && styles.heroVisualDesktop]}>
              <View style={[styles.phone, !isTablet && styles.phoneSmall]}>
                <Image source={IMAGES.onboardingImage} style={styles.phoneImage} resizeMode="cover" />
                <View style={styles.phoneShade} />
                <View style={styles.phoneCard}>
                  <View style={styles.phoneCardIcon}>
                    <CustomIcon Icon={ICONS.greenTickIcon} width={18} height={18} />
                  </View>
                  <View style={styles.flex1}>
                    <T size={13} weight="bold" color={COLORS.darkblue}>
                      Pickup Scheduled
                    </T>
                    <T size={11} color={COLORS.secondaryText}>
                      Laptops, Smart Phones • 3 items
                    </T>
                  </View>
                </View>
                <View style={styles.phoneTitle}>
                  <T size={20} weight="bold" color={COLORS.white}>
                    Every Circuit Has Value
                  </T>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* How it works */}
        <View onLayout={trackSection('how')} style={[container, styles.section]}>
          <T size={13} weight="bold" color={COLORS.primaryBlue} style={styles.eyebrow}>
            HOW IT WORKS
          </T>
          <T size={isTablet ? 38 : 28} weight="bold" color={COLORS.darkblue} lh={isTablet ? 48 : 36} style={styles.sectionTitle} accessibilityRole="header">
            Three steps from clutter to cash
          </T>
          <View style={[styles.grid, { flexDirection: isTablet ? 'row' : 'column' }]}>
            {STEPS.map(step => (
              <View key={step.n} style={[styles.stepCard, isTablet && styles.flex1]}>
                <View style={styles.stepTop}>
                  <View style={[styles.iconBubble, step.onBlue && styles.iconBubbleBlue]}>
                    <CustomIcon Icon={step.Icon} width={22} height={22} />
                  </View>
                  <T size={40} weight="extrabold" color="#E2E8F0">
                    {step.n}
                  </T>
                </View>
                <T size={19} weight="bold" color={COLORS.darkblue} style={styles.cardTitle}>
                  {step.title}
                </T>
                <T size={15} color={COLORS.secondaryText} lh={24}>
                  {step.text}
                </T>
              </View>
            ))}
          </View>
        </View>

        {/* What we collect */}
        <View onLayout={trackSection('collect')} style={styles.altSection}>
          <View style={[container, styles.section]}>
            <T size={13} weight="bold" color={COLORS.primaryBlue} style={styles.eyebrow}>
              WHAT WE COLLECT
            </T>
            <T size={isTablet ? 38 : 28} weight="bold" color={COLORS.darkblue} lh={isTablet ? 48 : 36} style={styles.sectionTitle} accessibilityRole="header">
              If it has a plug or a battery, we take it
            </T>
            <View style={styles.categoryGrid}>
              {CATEGORY_META.map(category => (
                <Pressable
                  key={category.id}
                  onPress={handleSchedule}
                  style={({ hovered }: any) => [
                    styles.categoryCard,
                    isDesktop
                      ? styles.categoryCardDesktop
                      : ({ width: isTablet ? '31.5%' : '47.5%' } as any),
                    hovered && styles.categoryHover,
                  ]}
                >
                  {/* The category icons carry their own circle */}
                  <CustomIcon Icon={category.Icon} width={64} height={64} />
                  <T size={14} weight="semibold" color={COLORS.darkblue} style={styles.center}>
                    {category.title}
                  </T>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Why Revolt */}
        <View onLayout={trackSection('why')} style={[container, styles.section]}>
          <T size={13} weight="bold" color={COLORS.primaryBlue} style={styles.eyebrow}>
            WHY REVOLT
          </T>
          <T size={isTablet ? 38 : 28} weight="bold" color={COLORS.darkblue} lh={isTablet ? 48 : 36} style={styles.sectionTitle} accessibilityRole="header">
            Don't throw it. Sell it.
          </T>
          <View style={[styles.grid, styles.wrap, { flexDirection: isTablet ? 'row' : 'column' }]}>
            {BENEFITS.map(benefit => (
              <View
                key={benefit.title}
                style={[
                  styles.benefitCard,
                  isTablet && ({ width: isDesktop ? '23.5%' : '48.5%' } as any),
                ]}
              >
                <View style={[styles.iconBubble, benefit.onBlue && styles.iconBubbleBlue]}>
                  <CustomIcon Icon={benefit.Icon} width={22} height={22} />
                </View>
                <T size={17} weight="bold" color={COLORS.darkblue} style={styles.cardTitle}>
                  {benefit.title}
                </T>
                <T size={14} color={COLORS.secondaryText} lh={22}>
                  {benefit.text}
                </T>
              </View>
            ))}
          </View>
        </View>

        {/* Collectors */}
        <View onLayout={trackSection('collectors')} style={[container, styles.sectionTight]}>
          <View style={[styles.collectorBanner, { flexDirection: isDesktop ? 'row' : 'column', padding: isTablet ? 48 : 28 }]}>
            <View style={[styles.flex1, styles.collectorCopy]}>
              <T size={13} weight="bold" color="#93C5FD" style={styles.eyebrow}>
                FOR COLLECTORS
              </T>
              <T size={isTablet ? 32 : 26} weight="bold" color={COLORS.white} lh={isTablet ? 42 : 34}>
                Your pickups, organised in one place
              </T>
              <T size={15} color={COLORS.mutedText} lh={24} style={styles.collectorText}>
                See today's and upcoming pickups, open the route to each address, mark items
                collected with the amount paid, and keep a full history of your jobs.
              </T>
            </View>
            <Pressable
              onPress={handleCollector}
              accessibilityRole="button"
              style={({ hovered }: any) => [styles.whiteBtn, hovered && styles.whiteHover]}
            >
              <T size={16} weight="semibold" color={COLORS.black}>
                Login as Collector
              </T>
            </Pressable>
          </View>
        </View>

        {/* Final CTA */}
        <View style={[container, styles.finalCta]}>
          <T size={isTablet ? 40 : 28} weight="extrabold" color={COLORS.darkblue} lh={isTablet ? 50 : 36} style={styles.center}>
            Ready to clear out your old electronics?
          </T>
          <T size={16} color={COLORS.secondaryText} lh={26} style={[styles.center, styles.finalText]}>
            Schedule a pickup today. We collect from your door and pay you on the spot.
          </T>
          <Pressable
            onPress={handleSchedule}
            accessibilityRole="button"
            style={({ hovered }: any) => [styles.primaryBtn, styles.selfCenter, hovered && styles.ctaHover]}
          >
            <T size={16} weight="semibold" color={COLORS.white}>
              Schedule a Pickup
            </T>
            <CustomIcon Icon={ICONS.arrowRight} width={18} height={18} />
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={[container, styles.footerInner, { flexDirection: isTablet ? 'row' : 'column' }]}>
            <View style={styles.logoRow}>
              <Image source={IMAGES.AppIcon} style={styles.logoSmall} />
              <View>
                <T size={16} weight="bold" color={COLORS.white}>
                  Revolt
                </T>
                <T size={12} color={COLORS.mutedText}>
                  E-Waste Collection
                </T>
              </View>
            </View>
            <View style={styles.footerLinks}>
              <Pressable onPress={() => openLegal('terms')} accessibilityRole="link">
                <T size={13} color={COLORS.mutedText}>
                  Terms of Service
                </T>
              </Pressable>
              <Pressable onPress={() => openLegal('privacy')} accessibilityRole="link">
                <T size={13} color={COLORS.mutedText}>
                  Privacy Policy
                </T>
              </Pressable>
              <Pressable onPress={handleCollector} accessibilityRole="link">
                <T size={13} color={COLORS.mutedText}>
                  Collector Login
                </T>
              </Pressable>
            </View>
            <T size={12} color={COLORS.secondaryText}>
              © {new Date().getFullYear()} Revolt. All rights reserved.
            </T>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Intro;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.white },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  container: { width: '100%', maxWidth: 1240, alignSelf: 'center' },
  flex1: { flex: 1 },
  center: { textAlign: 'center' },
  selfCenter: { alignSelf: 'center' },
  wrap: { flexWrap: 'wrap' },

  navbar: {
    backgroundColor: 'rgba(0,0,0,0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    zIndex: 10,
  },
  navInner: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 9 },
  logoSmall: { width: 40, height: 40, borderRadius: 10 },
  navLinks: { flexDirection: 'row', gap: 32 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navGhost: { paddingHorizontal: 16, height: 40, justifyContent: 'center' },
  navCta: {
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: COLORS.primaryBlue,
  },
  ctaHover: { backgroundColor: COLORS.lightBlue },

  hero: {
    backgroundColor: COLORS.black,
    backgroundImage:
      'radial-gradient(circle at 80% 30%, rgba(37,99,235,0.32), transparent 42%), radial-gradient(circle at 0% 100%, rgba(37,99,235,0.16), transparent 40%)',
    overflow: 'hidden',
  } as any,
  heroInner: { alignItems: 'center', gap: 48, paddingBottom: 72 },
  heroCopy: { width: '100%' },
  heroCopyDesktop: { flex: 1.1, width: 'auto' } as any,
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(37,99,235,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.35)',
    marginBottom: 22,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#60A5FA' },
  heroTitle: { marginBottom: 20 },
  heroText: { maxWidth: 560, marginBottom: 32 },
  heroActions: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  heroActionsStacked: { flexDirection: 'column', alignItems: 'stretch' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    paddingHorizontal: 26,
    borderRadius: 12,
    backgroundColor: COLORS.primaryBlue,
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    paddingHorizontal: 26,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  secondaryHover: { backgroundColor: 'rgba(255,255,255,0.06)' },
  heroPoints: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 28 },
  heroPoint: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroVisual: { width: '100%', alignItems: 'center' },
  heroVisualDesktop: { flex: 0.9, width: 'auto' } as any,
  phone: {
    width: 320,
    height: 620,
    borderRadius: 44,
    borderWidth: 10,
    borderColor: '#1E293B',
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    boxShadow: '0 40px 100px rgba(37,99,235,0.35)',
  } as any,
  phoneSmall: { width: 280, height: 520 },
  phoneImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  phoneShade: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)',
  } as any,
  phoneTitle: { position: 'absolute', left: 22, right: 22, bottom: 30 },
  phoneCard: {
    position: 'absolute',
    top: 28,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  phoneCardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.lightgreenbackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  section: { paddingTop: 88, paddingBottom: 88 },
  sectionTight: { paddingTop: 24, paddingBottom: 24 },
  altSection: { backgroundColor: COLORS.fadeWhite },
  eyebrow: { letterSpacing: 1.6, marginBottom: 12 },
  sectionTitle: { marginBottom: 40, maxWidth: 720 },
  grid: { gap: 20 },
  stepCard: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: COLORS.white,
  },
  stepTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.softBlueBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { marginTop: 4, marginBottom: 8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  categoryCard: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 28,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryCardDesktop: { flexGrow: 1, flexBasis: 0, minWidth: 150 },
  iconBubbleBlue: { backgroundColor: COLORS.primaryBlue },
  categoryHover: { borderColor: COLORS.primaryBlue, transform: [{ translateY: -2 }] },
  benefitCard: {
    gap: 6,
    padding: 24,
    borderRadius: 20,
    backgroundColor: COLORS.fadeWhite,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  collectorBanner: {
    alignItems: 'center',
    gap: 28,
    borderRadius: 28,
    backgroundColor: COLORS.black,
    backgroundImage:
      'radial-gradient(circle at 100% 0%, rgba(37,99,235,0.45), transparent 50%)',
  } as any,
  collectorCopy: { width: '100%' },
  collectorText: { marginTop: 12, maxWidth: 620 },
  whiteBtn: {
    height: 54,
    paddingHorizontal: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  whiteHover: { backgroundColor: '#E2E8F0' },
  finalCta: { paddingTop: 96, paddingBottom: 96, alignItems: 'center' },
  finalText: { marginTop: 14, marginBottom: 30, maxWidth: 560 },
  footer: { backgroundColor: COLORS.black, paddingVertical: 32 },
  footerInner: { alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 24 },
});

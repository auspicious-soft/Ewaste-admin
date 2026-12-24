import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { TermsPrivacyScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import {
  deviceWidth,
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';

const SUPPORT_PHONE = '+18001234567';

// Enable layout animation on Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type TabType = 'terms' | 'privacy';

interface PolicyItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

const TERMS_DATA: PolicyItem[] = [
  {
    id: 't1',
    number: '01',
    title: 'About the application',
    description:
      'Ekovia E-Waste Collection connects you with collectors nearby, so your old electronics can be picked up from your door and paid for at pickup.',
  },
  {
    id: 't2',
    number: '02',
    title: 'Booking a pickup',
    description:
      'Choose your waste and its quantity, then pick a date and time to book your pickup. Your pickup is directly assigned to a nearby collector. You can edit your details before booking, on Review.',
  },
  {
    id: 't3',
    number: '03',
    title: 'Payment at pickup',
    description:
      'The collector checks your items at pickup, decides the amount, and pays in cash or UPI on the spot. The app has no wallet and does not hold money - the amount is recorded in History only.',
  },
  {
    id: 't4',
    number: '04',
    title: 'Your responsibilities',
    description:
      'The items you dispose of are yours to give away. Describe them accurately, and be available at the time you pick.',
  },
  {
    id: 't5',
    number: '05',
    title: 'Collection & confirmation',
    description:
      'The collector marks the pickup Collected and enters the amount paid. Your confirmation of the collection and the amount received closes the job.',
  },
  {
    id: 't6',
    number: '06',
    title: 'Changes to these terms',
    description:
      'These terms may be updated from time to time. Continuing to use the app after an update means you accept them.',
  },
];

const PRIVACY_DATA: PolicyItem[] = [
  {
    id: 'p1',
    number: '01',
    title: 'Information we collect',
    description:
      'We collect your name, phone number, address, and profile details when you register, along with scrap items information, photos, and pickup request details.',
  },
  {
    id: 'p2',
    number: '02',
    title: 'How we use your data',
    description:
      'Your information is used solely to facilitate scrap pickups, match you with nearby certified collectors, verify collections, and maintain your service history.',
  },
  {
    id: 'p3',
    number: '03',
    title: 'Sharing with collectors',
    description:
      'Your contact number and pickup address are shared only with the assigned collector for your active request. We never sell or rent your personal information to third parties.',
  },
  {
    id: 'p4',
    number: '04',
    title: 'Location permissions',
    description:
      'We request location permissions to help you pinpoint your collection address accurately and find active collectors operating within your neighborhood.',
  },
  {
    id: 'p5',
    number: '05',
    title: 'Data storage & security',
    description:
      'All your personal data and transaction logs are stored with end-to-end encryption and industry-standard security protocols to prevent unauthorized access.',
  },
  {
    id: 'p6',
    number: '06',
    title: 'Your privacy rights',
    description:
      'You have the right to access, edit, or permanently delete your account and personal data at any time through the Profile settings in the app.',
  },
  {
    id: 'p7',
    number: '07',
    title: 'Policy updates',
    description:
      'We may revise this Privacy Policy periodically to reflect service improvements. Any changes will be posted here with an updated revision date.',
  },
];

const TermsPrivacy: FC<TermsPrivacyScreenProps> = ({ navigation, route }) => {
  const initialTab = route?.params?.initialTab || 'terms';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const pagerRef = useRef<any>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const isInitialMountedRef = useRef<boolean>(false);
  // Web: pages are as wide as the pager (a centred column on desktops), measured on layout
  const [pageWidth, setPageWidth] = useState(deviceWidth);
  const currentIndexRef = useRef(0);
  currentIndexRef.current = activeTab === 'privacy' ? 1 : 0;
  // Keep the current page in view when the width changes (window resized)
  useEffect(() => {
    pagerRef.current?.scrollTo({ x: currentIndexRef.current * pageWidth, animated: false });
  }, [pageWidth]);

  useEffect(() => {
    if (!isInitialMountedRef.current) {
      isInitialMountedRef.current = true;
      return;
    }
    if (route?.params?.initialTab) {
      const tab = route.params.initialTab;
      setActiveTab(tab);
      const index = tab === 'terms' ? 0 : 1;
      pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true });
    }
  }, [route?.params?.initialTab]);

  const handleSelectTab = (tab: TabType) => {
    if (tab === activeTab) return;
    isProgrammaticScrollRef.current = true;
    setActiveTab(tab);
    const index = tab === 'terms' ? 0 : 1;
    pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true });
    // react-native-web sends no drag / momentum-end events to clear the flag
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 600);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScrollRef.current) return;
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    const newTab: TabType = pageIndex === 1 ? 'privacy' : 'terms';
    if (newTab !== activeTab) {
      setActiveTab(newTab);
    }
  };

  const handleScrollBeginDrag = () => {
    isProgrammaticScrollRef.current = false;
  };

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    isProgrammaticScrollRef.current = false;
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    const newTab: TabType = pageIndex === 1 ? 'privacy' : 'terms';
    if (newTab !== activeTab) {
      setActiveTab(newTab);
    }
  };

  const handleCallSupport = () => {
    Alert.alert(
      'Call Support',
      `Would you like to connect with Ekovia customer support helpline at ${SUPPORT_PHONE}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => {
            Linking.openURL(`tel:${SUPPORT_PHONE}`).catch(() => {
              showToast({
                type: 'info',
                title: 'Notice',
                message: 'Phone dialer is not supported on this device.',
              });
            });
          },
        },
      ],
    );
  };

  const renderPolicyContent = (data: PolicyItem[], key: string) => (
    <View key={key} style={[styles.pageContainer, { width: pageWidth }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        nestedScrollEnabled={true}
        style={styles.pageScroll}
      >
        {/* Content Card */}
        <View style={styles.contentCard}>
          {data.map((item, index) => {
            const isLast = index === data.length - 1;
            return (
              <View
                key={item.id}
                style={[
                  styles.itemRow,
                  isLast ? styles.itemRowLast : undefined,
                ]}
              >
                {/* Number */}
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={14}
                  color={COLORS.primaryBlue}
                  style={styles.itemNumber}
                >
                  {item.number}
                </CustomText>

                {/* Text Content */}
                <View style={styles.itemTextContainer}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={14}
                    color={COLORS.primaryText}
                    style={styles.itemTitle}
                  >
                    {item.title}
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={12}
                    color={COLORS.secondaryText}
                    style={styles.itemDescription}
                  >
                    {item.description}
                  </CustomText>
                </View>
              </View>
            );
          })}
        </View>

        {/* Still Need Help Section */}
        <CustomText
          fontFamily="plusBold"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.needHelpTitle}
        >
          NEED HELP?
        </CustomText>

        <View style={styles.supportCard}>
          <CustomText
            fontFamily="plusRegular"
            fontSize={13}
            color={COLORS.secondaryText}
            style={styles.supportDescription}
          >
            Our team can help with your pickup, payment, or account.
          </CustomText>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleCallSupport}
            style={styles.callSupportButton}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={13}
              color={COLORS.white}
            >
              {`Call Support · ${SUPPORT_PHONE}`}
            </CustomText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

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
          fontSize={19}
          color={COLORS.primaryText}
          style={styles.headerTitle}
        >
          Terms & Privacy
        </CustomText>
      </View>

      {/* Segment Tabs */}
      <View style={styles.tabsRowContainer}>
        <View style={styles.tabsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleSelectTab('terms')}
            style={[
              styles.tabPill,
              activeTab === 'terms'
                ? styles.tabPillActive
                : styles.tabPillInactive,
            ]}
          >
            <CustomText
              fontFamily={activeTab === 'terms' ? 'plusSemiBold' : 'plusMedium'}
              fontSize={11}
              color={
                activeTab === 'terms' ? COLORS.white : COLORS.secondaryText
              }
            >
              Terms & Conditions
            </CustomText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleSelectTab('privacy')}
            style={[
              styles.tabPill,
              activeTab === 'privacy'
                ? styles.tabPillActive
                : styles.tabPillInactive,
            ]}
          >
            <CustomText
              fontFamily={
                activeTab === 'privacy' ? 'plusSemiBold' : 'plusMedium'
              }
              fontSize={11}
              color={
                activeTab === 'privacy' ? COLORS.white : COLORS.secondaryText
              }
            >
              Privacy Policy
            </CustomText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Horizontal Swipeable Pager */}
      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{
          x: initialTab === 'privacy' ? pageWidth : 0,
          y: 0,
        }}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.pager}
        onLayout={e => {
          const width = e.nativeEvent.layout.width;
          if (width > 0 && Math.abs(width - pageWidth) > 1) {
            setPageWidth(width);
          }
        }}
      >
        {renderPolicyContent(TERMS_DATA, 'terms')}
        {renderPolicyContent(PRIVACY_DATA, 'privacy')}
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsPrivacy;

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
  tabsRowContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(4),
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginBottom: verticalScale(14),
  },
  pager: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
  },
  pageScroll: {
    flex: 1,
  },
  tabPill: {
    paddingHorizontal: horizontalScale(18),
    paddingVertical: verticalScale(8),
    borderRadius: horizontalScale(20),
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flex:1
  },
  tabPillActive: {
    backgroundColor: COLORS.black,
    borderColor: COLORS.black,
  },
  tabPillInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.strokeBorder,
  },
  contentCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: horizontalScale(18),
    paddingVertical: verticalScale(20),
    marginBottom: verticalScale(20),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: verticalScale(18),
  },
  itemRowLast: {
    marginBottom: 0,
  },
  itemNumber: {
    width: horizontalScale(26),
    marginRight: horizontalScale(4),
    lineHeight: responsiveFontSize(18),
  },
  itemTextContainer: {
    flex: 1,
  },
  itemTitle: {
    lineHeight: responsiveFontSize(18),
    marginBottom: verticalScale(4),
  },
  itemDescription: {
    lineHeight: responsiveFontSize(18),
  },
  needHelpTitle: {
    letterSpacing: 1,
    marginBottom: verticalScale(12),
  },
  supportCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: horizontalScale(18),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  supportDescription: {
    marginBottom: verticalScale(14),
    lineHeight: responsiveFontSize(18),
    width: '80%',
  },
  callSupportButton: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: horizontalScale(22),
    paddingVertical: verticalScale(11),
    paddingHorizontal: horizontalScale(22),
    alignSelf: 'flex-start',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 2,
  },
});

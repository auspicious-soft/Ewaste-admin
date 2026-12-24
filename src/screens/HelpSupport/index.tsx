import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  LayoutAnimation,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import FONTS from '../../Assets/Fonts';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { HelpSupportScreenProps } from '../../Typings/route';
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

export type HelpCategory = 'All' | 'Pickup' | 'Payment' | 'My Account';

export interface FAQItem {
  id: string;
  category: 'Pickup' | 'Payment' | 'My Account';
  question: string;
  answer: string;
}

const TABS: HelpCategory[] = ['All', 'Pickup', 'Payment', 'My Account'];

const FAQ_DATA: FAQItem[] = [
  // --- Pickup Category ---
  {
    id: 'pickup_1',
    category: 'Pickup',
    question: 'How does a pickup work?',
    answer:
      'Choose your waste, pick a date and time, and send a request. A collector nearby accepts, calls you, collects from your door, and pays at pickup.',
  },
  {
    id: 'pickup_2',
    category: 'Pickup',
    question: 'How and when do I get paid?',
    answer:
      'You receive payment immediately when the collector arrives and weighs/verifies your items. Payment can be made in cash, instant UPI transfer, or direct bank transfer.',
  },
  {
    id: 'pickup_3',
    category: 'Pickup',
    question: 'What if no collector accepts?',
    answer:
      'If no collector accepts your request within 30 minutes, our support team will automatically reassign it to the next available collector or help you reschedule at your preferred time.',
  },
  {
    id: 'pickup_4',
    category: 'Pickup',
    question: "What if the collector doesn't arrive?",
    answer:
      'If the collector is delayed, you can call them directly through the app or reach out to our support team. You can also reschedule or cancel the pickup at no cost.',
  },
  {
    id: 'pickup_5',
    category: 'Pickup',
    question: 'Can I reschedule or cancel a pickup?',
    answer:
      'Yes, you can easily reschedule or cancel your pickup anytime before the collector arrives by opening the request in the Pickups tab and selecting your preferred action.',
  },
  {
    id: 'pickup_6',
    category: 'Pickup',
    question: 'What items are accepted for pickup?',
    answer:
      'We accept electronic waste (e-waste such as laptops, smartphones, monitors), home appliances, automotive batteries, scrap metals, and bulk recyclable paper or plastic materials.',
  },

  // --- Payment Category ---
  {
    id: 'payment_1',
    category: 'Payment',
    question: 'Which payment modes are supported?',
    answer:
      'We support instant UPI (Google Pay, PhonePe, Paytm, BHIM), direct bank transfer (IMPS), and instant cash on the spot upon pickup completion.',
  },
  {
    id: 'payment_2',
    category: 'Payment',
    question: 'How are prices calculated for scrap items?',
    answer:
      'Prices are calculated based on live recycling market rates per kilogram or fixed standard unit prices for electronics. The collector will weigh or inspect items in front of you.',
  },
  {
    id: 'payment_3',
    category: 'Payment',
    question: 'What if there is a discrepancy in payment?',
    answer:
      'If you notice any discrepancy with weight or payment amount, please tap "Call Support" or report the issue in the Pickup Details screen within 24 hours for immediate resolution.',
  },
  {
    id: 'payment_4',
    category: 'Payment',
    question: 'Are there any pickup charges or deduction fees?',
    answer:
      'No, our doorstep collection service is 100% free with zero hidden platform charges, deductions, or pickup fees. You receive the full evaluated amount.',
  },
  {
    id: 'payment_5',
    category: 'Payment',
    question: 'Do I get a receipt for my payment?',
    answer:
      'Yes, once the pickup is finished, a digital invoice and receipt are automatically generated and saved under your History tab for future reference.',
  },

  // --- My Account Category ---
  {
    id: 'account_1',
    category: 'My Account',
    question: 'How do I update my profile details?',
    answer:
      'Navigate to the Profile tab and tap "Edit Profile" to update your full name, email address, and profile picture, then tap Save Changes.',
  },
  {
    id: 'account_2',
    category: 'My Account',
    question: 'Can I manage multiple pickup addresses?',
    answer:
      'Yes, go to Profile > Saved Addresses to add, edit, or set default pickup locations for your home, office, or other locations.',
  },
  {
    id: 'account_3',
    category: 'My Account',
    question: 'How do I change my registered phone number?',
    answer:
      'You can update your phone number in Edit Profile. A verification OTP will be sent to confirm and secure your new mobile number.',
  },
  {
    id: 'account_4',
    category: 'My Account',
    question: 'How do I delete my account?',
    answer:
      'You can request account deletion from Profile > Delete Account. All your account data, saved addresses, and history will be permanently deleted.',
  },
  {
    id: 'account_5',
    category: 'My Account',
    question: 'Is my personal data safe with Ekovia?',
    answer:
      'Yes, we follow strict data privacy standards. Your address and contact details are encrypted and only shared with your assigned collector during active pickups.',
  },
];

const HelpSupport: FC<HelpSupportScreenProps> = ({ navigation, route }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const initialCategory: HelpCategory =
    (route?.params as any)?.category || 'All';
  const [selectedTab, setSelectedTab] = useState<HelpCategory>(initialCategory);
  const [expandedId, setExpandedId] = useState<string | null>('pickup_1');

  const pagerRef = useRef<any>(null);
  const tabsScrollRef = useRef<any>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  // Web: pages are as wide as the pager (a centred column on desktops), measured on layout
  const [pageWidth, setPageWidth] = useState(deviceWidth);
  const currentIndexRef = useRef(0);
  currentIndexRef.current = Math.max(0, TABS.indexOf(selectedTab));
  // Keep the current page in view when the width changes (window resized)
  useEffect(() => {
    pagerRef.current?.scrollTo({ x: currentIndexRef.current * pageWidth, animated: false });
  }, [pageWidth]);

  useEffect(() => {
    const category = (route?.params as any)?.category;
    if (category && TABS.includes(category)) {
      setSelectedTab(category);
      const index = TABS.indexOf(category);
      setTimeout(() => {
        pagerRef.current?.scrollTo({ x: index * pageWidth, animated: false });
        tabsScrollRef.current?.scrollTo({
          x: Math.max(0, (index - 1) * horizontalScale(70)),
          animated: false,
        });
      }, 50);
    }
  }, [route?.params]);

  const handleToggleAccordion = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleSelectTab = (tab: HelpCategory, index: number) => {
    if (tab === selectedTab) return;
    isProgrammaticScrollRef.current = true;
    setSelectedTab(tab);
    tabsScrollRef.current?.scrollTo({
      x: Math.max(0, (index - 1) * horizontalScale(70)),
      animated: true,
    });
    pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true });
    // react-native-web sends no drag / momentum-end events to clear the flag
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 600);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScrollRef.current) {
      return;
    }
    const offsetX = e.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(offsetX / pageWidth);
    const newTab = TABS[pageIndex];
    if (newTab && newTab !== selectedTab) {
      setSelectedTab(newTab);
      tabsScrollRef.current?.scrollTo({
        x: Math.max(0, (pageIndex - 1) * horizontalScale(70)),
        animated: true,
      });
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
    const newTab = TABS[pageIndex];
    if (newTab && newTab !== selectedTab) {
      setSelectedTab(newTab);
      tabsScrollRef.current?.scrollTo({
        x: Math.max(0, (pageIndex - 1) * horizontalScale(70)),
        animated: true,
      });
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

  // Pre-filter FAQs per tab to maximize scroll performance
  const faqsByTab = useMemo(() => {
    const trimmedQuery = searchQuery.trim().toLowerCase();
    const result: Record<HelpCategory, FAQItem[]> = {
      All: [],
      Pickup: [],
      Payment: [],
      'My Account': [],
    };

    TABS.forEach(tab => {
      result[tab] = FAQ_DATA.filter(item => {
        const matchesTab = tab === 'All' || item.category === tab;
        if (!trimmedQuery) {
          return matchesTab;
        }
        return (
          matchesTab &&
          (item.question.toLowerCase().includes(trimmedQuery) ||
            item.answer.toLowerCase().includes(trimmedQuery))
        );
      });
    });

    return result;
  }, [searchQuery]);

  const renderTabPage = (tab: HelpCategory) => {
    const faqs = faqsByTab[tab] || [];

    return (
      <View key={tab} style={[styles.pageContainer, { width: pageWidth }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          style={styles.pageScroll}
        >
          {faqs.length > 0 ? (
            <View style={styles.faqList}>
              {faqs.map(item => {
                const isExpanded = expandedId === item.id;
                return (
                  <View key={item.id} style={styles.faqCard}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleToggleAccordion(item.id)}
                      style={styles.faqHeaderRow}
                    >
                      <CustomText
                        fontFamily="plusBold"
                        fontSize={14}
                        color={COLORS.primaryText}
                        style={styles.faqQuestion}
                      >
                        {item.question}
                      </CustomText>
                      <View style={styles.arrowIconContainer}>
                        <CustomIcon
                          Icon={isExpanded ? ICONS.upArrow : ICONS.downArrow}
                          width={16}
                          height={16}
                        />
                      </View>
                    </TouchableOpacity>

                    {isExpanded && (
                      <CustomText
                        fontFamily="plusRegular"
                        fontSize={13}
                        color={COLORS.secondaryText}
                        style={styles.faqAnswer}
                      >
                        {item.answer}
                      </CustomText>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={15}
                color={COLORS.primaryText}
                style={styles.emptyTitle}
              >
                No articles found
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={13}
                color={COLORS.secondaryText}
                style={styles.emptyDescription}
              >
                {`We couldn't find any articles matching "${searchQuery}". Try searching with different keywords or contact support.`}
              </CustomText>
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearSearchBtn}
              >
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={13}
                  color={COLORS.primaryBlue}
                >
                  Clear Search
                </CustomText>
              </TouchableOpacity>
            </View>
          )}

          {/* Still Need Help Section */}
          <CustomText
            fontFamily="plusBold"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.stillNeedHelpTitle}
          >
            STILL NEED HELP?
          </CustomText>

          <View style={styles.supportCard}>
            <CustomText
              fontFamily="plusRegular"
              fontSize={13}
              color={COLORS.secondaryText}
              style={styles.supportDescription}
            >
              Our team can help with your pickup, payment or account.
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
  };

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
          Help & Support
        </CustomText>
      </View>

      {/* Top Fixed Controls */}
      <View style={styles.topFixedContainer}>
        {/* Search Input */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search help articles ..."
            placeholderTextColor={COLORS.mutedText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && Platform.OS === 'android' && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={10}
              style={styles.clearButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.secondaryText}
              >
                ✕
              </CustomText>
            </TouchableOpacity>
          )}
        </View>

        {/* Section Title */}
        <CustomText
          fontFamily="plusBold"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          FREQUENTLY ASKED QUESTIONS
        </CustomText>

        {/* Category Tabs */}
        <View style={styles.tabsContainer}>
          <ScrollView
            ref={tabsScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsRow}
          >
            {TABS.map((tab, index) => {
              const isActive = selectedTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  activeOpacity={0.8}
                  onPress={() => handleSelectTab(tab, index)}
                  style={[
                    styles.tabPill,
                    isActive ? styles.tabPillActive : styles.tabPillInactive,
                  ]}
                >
                  <CustomText
                    fontFamily={isActive ? 'plusSemiBold' : 'plusMedium'}
                    fontSize={13}
                    color={isActive ? COLORS.white : COLORS.secondaryText}
                  >
                    {tab}
                  </CustomText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Horizontal Swipeable Pager */}
      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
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
        {TABS.map(tab => renderTabPage(tab))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpSupport;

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
  topFixedContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(6),
  },
  searchContainer: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  clearButton: {
    paddingLeft: horizontalScale(8),
  },
  sectionTitle: {
    letterSpacing: 1,
    marginBottom: verticalScale(10),
  },
  tabsContainer: {
    marginHorizontal: -horizontalScale(20),
    marginBottom: verticalScale(12),
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(20),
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
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(40),
  },
  tabPill: {
    paddingHorizontal: horizontalScale(18),
    paddingVertical: verticalScale(8),
    borderRadius: horizontalScale(20),
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: COLORS.black,
    borderColor: COLORS.black,
  },
  tabPillInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.strokeBorder,
  },
  faqList: {
    marginBottom: verticalScale(12),
  },
  faqCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(12),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  faqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqQuestion: {
    flex: 1,
    marginRight: horizontalScale(12),
  },
  arrowIconContainer: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faqAnswer: {
    marginTop: verticalScale(10),
    lineHeight: responsiveFontSize(19),
  },
  emptyContainer: {
    paddingVertical: verticalScale(30),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    marginBottom: verticalScale(6),
  },
  emptyDescription: {
    textAlign: 'center',
    lineHeight: responsiveFontSize(18),
    marginBottom: verticalScale(14),
  },
  clearSearchBtn: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(14),
  },
  stillNeedHelpTitle: {
    letterSpacing: 1,
    marginTop: verticalScale(12),
    marginBottom: verticalScale(12),
  },
  supportCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    padding: horizontalScale(18),
    shadowColor: '#000',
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

import React, { FC, useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { OnBoardScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';

type OnboardingSlide = {
  id: string;
  image: Source | number;
  title: string;
  description: string;
};

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    image: IMAGES.onboardingImage,
    title: 'Every Circuit Has Value',
    description:
      'Old phones, laptops and circuit boards are worth cash. Book a doorstep pickup in under 2 minutes.',
  },
  {
    id: '2',
    image: IMAGES.onboardingImage2,
    title: "Don't Throw It. Sell It.",
    description:
      'Your old electronics lying at home can turn into cash. Pick a time, we collect from your door.',
  },
  {
    id: '3',
    image: IMAGES.onboardingImage3,
    title: 'Old Tech. Instant Cash.',
    description:
      'Dispose your unused electronics from home and get paid at pickup, in cash or UPI.',
  },
];

const ICON_WIDTH = horizontalScale(46);
const ICON_HEIGHT = horizontalScale(45);
const NAV_BUTTON_SIZE = horizontalScale(50);

const Onboarding: FC<OnBoardScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const topInset = insets.top || StatusBar.currentHeight || 0;
  const { width: windowWidth } = useWindowDimensions();
  const screenWidth = Dimensions.get('window').width;
  // Web: the slides take the width of their container (a column on desktops)
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const width =
    measuredWidth || (windowWidth > 0 ? windowWidth : screenWidth);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const currentSlide = SLIDES[activeIndex];
  const isFirstSlide = activeIndex === 0;
  const isLastSlide = activeIndex === SLIDES.length - 1;

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: width,
      offset: width * index,
      index,
    }),
    [width],
  );

  const goToSlide = useCallback(
    (index: number) => {
      flatListRef.current?.scrollToOffset({
        offset: index * width,
        animated: true,
      });
      setActiveIndex(index);
    },
    [width],
  );

  const handleComplete = useCallback(() => {
    const routeNames = navigation.getState()?.routeNames ?? [];
    if (routeNames.includes('signUp')) {
      navigation.navigate('signUp');
    } else if (routeNames.includes('signIn')) {
      navigation.navigate('signIn');
    }
  }, [navigation]);

  const handleBack = () => {
    if (!isFirstSlide) {
      goToSlide(activeIndex - 1);
    }
  };

  const handleNext = () => {
    if (isLastSlide) {
      handleComplete();
      return;
    }
    goToSlide(activeIndex + 1);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) {
      return;
    }
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.max(0, Math.min(index, SLIDES.length - 1)));
  };

  const renderSlide = useCallback(
    ({ item }: ListRenderItemInfo<OnboardingSlide>) => (
      <View style={[styles.slideItem, { width }]}>
        <FastImage
          source={item.image}
          resizeMode="cover"
          style={styles.slideImage}
        />
      </View>
    ),
    [width],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      {/* Only the top status bar / corner cutout area is white */}
      <View
        style={[
          styles.topHeaderBackground,
          { height: topInset + horizontalScale(35) },
        ]}
      />
      <View
        style={[styles.container, { marginTop: topInset }]}
        onLayout={e => setMeasuredWidth(e.nativeEvent.layout.width)}
      >
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          renderItem={renderSlide}
          keyExtractor={item => item.id}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScrollEnd}
          // react-native-web has no momentum events: follow the scroll position
          onScroll={handleScrollEnd}
          scrollEventThrottle={32}
          getItemLayout={getItemLayout}
          initialNumToRender={SLIDES.length}
          maxToRenderPerBatch={SLIDES.length}
          windowSize={SLIDES.length}
          removeClippedSubviews={false}
          style={styles.flatList}
          contentContainerStyle={styles.flatListContent}
        />

        {!isLastSlide && (
          <TouchableOpacity
            activeOpacity={0.8}
            hitSlop={10}
            onPress={handleComplete}
            style={styles.skipButton}
          >
            <CustomText
              fontFamily="plusRegular"
              fontSize={12}
              color={COLORS.white}
            >
              Skip
            </CustomText>
          </TouchableOpacity>
        )}

        <View
          style={[
            styles.bottomSheet,
            { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
          ]}
        >
          <View style={styles.infoCard}>
            <CustomIcon
              Icon={ICONS.onboardingIcon}
              width={ICON_WIDTH}
              height={ICON_HEIGHT}
            />

            <View style={styles.infoTextContainer}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={16}
                color={COLORS.white}
                numberOfLines={1}
                style={styles.infoTitle}
              >
                {currentSlide.title}
              </CustomText>
              <CustomText
                fontFamily="spaceRegular"
                fontSize={11}
                color={COLORS.white}
                style={styles.infoDescription}
              >
                {currentSlide.description}
              </CustomText>
            </View>
          </View>

          <View style={styles.controlsPill}>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={isFirstSlide}
              onPress={handleBack}
            >
              <CustomIcon
                Icon={
                  isFirstSlide
                    ? ICONS.onboardingBackIcon
                    : ICONS.onboardingBackwardIcon
                }
                width={NAV_BUTTON_SIZE}
                height={NAV_BUTTON_SIZE}
              />
            </TouchableOpacity>

            <View style={styles.paginationContainer}>
              {SLIDES.map((slide, index) => (
                <View
                  key={slide.id}
                  style={index === activeIndex ? styles.activeDot : styles.dot}
                />
              ))}
            </View>

            <TouchableOpacity activeOpacity={0.8} onPress={handleNext}>
              <CustomIcon
                Icon={ICONS.onboardingNextIcon}
                width={NAV_BUTTON_SIZE}
                height={NAV_BUTTON_SIZE}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topHeaderBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
  },
  container: {
    flex: 1,
    borderTopLeftRadius: horizontalScale(30),
    borderTopRightRadius: horizontalScale(30),
    overflow: 'hidden',
    backgroundColor: COLORS.darkblue,
  },
  flatList: {
    flex: 1,
    backgroundColor: COLORS.darkblue,
  },
  flatListContent: {
    minHeight: '100%',
  },
  slideItem: {
    height: '100%',
    overflow: 'hidden',
    backgroundColor: COLORS.darkblue,
  },
  slideImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: horizontalScale(30),
    borderTopRightRadius: horizontalScale(30),
  },
  skipButton: {
    position: 'absolute',
    top: verticalScale(20),
    right: horizontalScale(20),
    zIndex: 10,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.primaryBlue,
    borderTopLeftRadius: horizontalScale(24),
    borderTopRightRadius: horizontalScale(24),
    paddingTop: verticalScale(16),
    paddingHorizontal: horizontalScale(12),
  },
  infoCard: {
    height: verticalScale(86),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightBlue,
    borderRadius: horizontalScale(18),
    paddingHorizontal: horizontalScale(12),
    gap: horizontalScale(10),
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    lineHeight: responsiveFontSize(20),
    marginBottom: verticalScale(3),
  },
  infoDescription: {
    lineHeight: responsiveFontSize(15),
  },
  controlsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.darkblue,
    borderRadius: 999,
    padding: horizontalScale(5),
    marginTop: verticalScale(14),
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  dot: {
    width: horizontalScale(6),
    height: horizontalScale(6),
    borderRadius: horizontalScale(3),
    backgroundColor: COLORS.secondaryText,
  },
  activeDot: {
    width: horizontalScale(8),
    height: horizontalScale(8),
    borderRadius: horizontalScale(4),
    backgroundColor: COLORS.white,
  },
});

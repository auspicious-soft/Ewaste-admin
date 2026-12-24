import React, { FC, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Source } from '@d11/react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type ImageViewerModalProps = {
  visible: boolean;
  imageSource?: Source | number;
  images?: (Source | number | string)[];
  initialIndex?: number;
  title?: string;
  onClose: () => void;
};

const ImageViewerModal: FC<ImageViewerModalProps> = ({
  visible,
  imageSource,
  images,
  initialIndex = 0,
  title = 'Photo Viewer',
  onClose,
}) => {
  // Web: the viewer fills the browser window
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);

  // Normalize photo sources
  const photoList: (Source | number)[] = React.useMemo(() => {
    if (images && images.length > 0) {
      return images.map(img => (typeof img === 'string' ? { uri: img } : img));
    }
    if (imageSource) {
      return [
        typeof imageSource === 'string' ? { uri: imageSource } : imageSource,
      ];
    }
    return [];
  }, [images, imageSource]);

  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) {
      const targetIdx =
        initialIndex >= 0 && initialIndex < photoList.length ? initialIndex : 0;
      setCurrentIndex(targetIdx);

      const timer = setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetIdx,
          animated: false,
        });
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [visible, initialIndex, photoList.length]);

  const goToIndex = (index: number) => {
    if (index < 0 || index >= photoList.length) {
      return;
    }
    flatListRef.current?.scrollToIndex({ index, animated: true });
    setCurrentIndex(index);
  };

  // Keyboard navigation on web: left/right arrows switch images, Esc closes
  useEffect(() => {
    if (!visible || typeof window === 'undefined') {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToIndex(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        goToIndex(currentIndex + 1);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, currentIndex, photoList.length]);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photoList.length - 1;

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={12}
            onPress={onClose}
            style={styles.backButton}
          >
            <CustomIcon
              Icon={ICONS.xmark}
              width={verticalScale(32)}
              height={verticalScale(32)}
            />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <CustomText
              fontFamily="plusBold"
              fontSize={16}
              color={COLORS.white}
              style={styles.headerTitle}
            >
              {photoList.length > 1
                ? `${currentIndex + 1} / ${photoList.length}`
                : title}
            </CustomText>
          </View>

          {/* Spacer to balance header */}
          <View style={styles.rightPlaceholder} />
        </View>

        {/* Swipeable / Scrollable Image Slider */}
        <View style={styles.sliderContainer}>
          <FlatList
            ref={flatListRef}
            data={photoList}
            keyExtractor={(_, index) => `img-viewer-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={
              initialIndex >= 0 && initialIndex < photoList.length
                ? initialIndex
                : 0
            }
            getItemLayout={(_, index) => ({
              length: deviceWidth,
              offset: deviceWidth * index,
              index,
            })}
            onScrollToIndexFailed={info => {
              setTimeout(() => {
                flatListRef.current?.scrollToIndex({
                  index: info.index,
                  animated: false,
                });
              }, 50);
            }}
            // react-native-web has no momentum events: follow the scroll position
            scrollEventThrottle={32}
            onScroll={event => {
              const newIndex = Math.round(
                event.nativeEvent.contentOffset.x / deviceWidth,
              );
              if (newIndex >= 0 && newIndex < photoList.length) {
                setCurrentIndex(newIndex);
              }
            }}
            onMomentumScrollEnd={event => {
              const newIndex = Math.round(
                event.nativeEvent.contentOffset.x / deviceWidth,
              );
              if (newIndex >= 0 && newIndex < photoList.length) {
                setCurrentIndex(newIndex);
              }
            }}
            renderItem={({ item }) => (
              <View style={[styles.slideItem, { width: deviceWidth }]}>
                <Image
                  source={item}
                  style={[
                    styles.fullImage,
                    {
                      width: Math.min(deviceWidth, 1100),
                      height: Math.round((deviceHeight * 3) / 4),
                    },
                  ]}
                  resizeMode="contain"
                />
              </View>
            )}
          />

          {/* Previous / Next arrows */}
          {photoList.length > 1 && hasPrev && (
            <TouchableOpacity
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Previous image"
              onPress={() => goToIndex(currentIndex - 1)}
              style={[styles.navButton, styles.navButtonLeft]}
            >
              <CustomText
                fontFamily="plusBold"
                fontSize={28}
                color={COLORS.white}
                style={styles.navArrowText}
              >
                ‹
              </CustomText>
            </TouchableOpacity>
          )}
          {photoList.length > 1 && hasNext && (
            <TouchableOpacity
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Next image"
              onPress={() => goToIndex(currentIndex + 1)}
              style={[styles.navButton, styles.navButtonRight]}
            >
              <CustomText
                fontFamily="plusBold"
                fontSize={28}
                color={COLORS.white}
                style={styles.navArrowText}
              >
                ›
              </CustomText>
            </TouchableOpacity>
          )}
        </View>

        {/* Bottom Pagination Dots */}
        {photoList.length > 1 && photoList.length <= 12 && (
          <View style={styles.paginationDotsContainer}>
            {photoList.map((_, dotIdx) => {
              const isActive = dotIdx === currentIndex;
              return (
                <TouchableOpacity
                  key={`dot-${dotIdx}`}
                  activeOpacity={0.7}
                  hitSlop={8}
                  onPress={() => {
                    flatListRef.current?.scrollToIndex({
                      index: dotIdx,
                      animated: true,
                    });
                    setCurrentIndex(dotIdx);
                  }}
                  style={[
                    styles.paginationDot,
                    isActive
                      ? styles.paginationDotActive
                      : styles.paginationDotInactive,
                  ]}
                />
              );
            })}
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
};

export default ImageViewerModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
    zIndex: 10,
  },
  backButton: {
    zIndex: 11,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    textAlign: 'center',
  },
  rightPlaceholder: {
    width: verticalScale(32),
  },
  sliderContainer: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  slideItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {},
  navButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  navArrowText: {
    lineHeight: 30,
    marginTop: -3,
  },
  navButtonLeft: {
    left: 16,
  },
  navButtonRight: {
    right: 16,
  },
  paginationDotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(16),
    gap: 8,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
  },
  paginationDotActive: {
    width: 22,
    backgroundColor: COLORS.white,
  },
  paginationDotInactive: {
    width: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
});

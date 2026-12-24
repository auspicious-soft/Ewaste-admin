import React, { FC, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { gridItemWidth, useResponsive } from '../../Utilities/Responsive';
import { useSheetLayout } from '../../Utilities/ModalLayout';
import { WasteCategory, WasteItemData } from './types';

export const WASTE_CATEGORIES: WasteCategory[] = [
  {
    id: 'smartphones',
    title: 'Smartphones',
    subtitle: 'Phones & Tablets',
    icon: ICONS.smartphone,
  },
  {
    id: 'laptops',
    title: 'Laptops',
    subtitle: 'Mac & PCs',
    icon: ICONS.laptops,
  },
  {
    id: 'monitors',
    title: 'TV & Monitors',
    subtitle: 'LEDs & CRT',
    icon: ICONS.monitor,
  },
  {
    id: 'appliances',
    title: 'Appliances',
    subtitle: 'Mixer, Oven, etc.',
    icon: ICONS.appliances,
  },
  {
    id: 'batteries',
    title: 'Batteries',
    subtitle: 'Dry Cell, Lithium etc.',
    icon: ICONS.batteries,
  },
  {
    id: 'others',
    title: 'Others',
    subtitle: 'Bulk E-Waste',
    icon: ICONS.cartbag,
  },
];

const CARD_GAP = horizontalScale(10);

type Step1ChooseWasteProps = {
  selectedCategoryId: string | null;
  showCategoryGrid?: boolean;
  onSelectCategory: (category: WasteCategory) => void;
  items: WasteItemData[];
  onUpdateItemCategory?: (id: string, category: WasteCategory) => void;
  onUpdateItemQuantity: (id: string, delta: number) => void;
  onToggleItemPhoto?: (id: string) => void;
  onPickPhoto?: (id: string) => void;
  onRemovePhoto?: (id: string, photoUri?: string) => void;
  onAddItem: (category?: WasteCategory) => void;
  onRemoveItem: (id: string) => void;
};

const Step1ChooseWaste: FC<Step1ChooseWasteProps> = ({
  selectedCategoryId,
  showCategoryGrid,
  onSelectCategory,
  items,
  onUpdateItemCategory,
  onUpdateItemQuantity,
  onToggleItemPhoto,
  onPickPhoto,
  onRemovePhoto,
  onAddItem,
  onRemoveItem,
}) => {
  const isGridVisible = showCategoryGrid ?? items.length === 0;
  // Web: the photo viewer is full-window; the category grid widens on large screens
  const { width: viewerWidth } = useWindowDimensions();
  const { isTablet } = useResponsive();
  const sheetLayout = useSheetLayout();
  // State for full-screen photo modal slider
  const [viewerState, setViewerState] = useState<{
    photos: string[];
    currentIndex: number;
  } | null>(null);

  const flatListRef = useRef<FlatList<string>>(null);

  const openPhotoViewer = (photos: string[], initialIndex: number) => {
    setViewerState({
      photos,
      currentIndex: initialIndex,
    });
  };

  const closePhotoViewer = () => {
    setViewerState(null);
  };
  // Item ID currently opening the category dropdown sheet ('new' for adding new item)
  const [categoryPickerItemId, setCategoryPickerItemId] = useState<string | null>(
    null,
  );

  const activePickerItem =
    categoryPickerItemId && categoryPickerItemId !== 'new'
      ? items.find(it => it.id === categoryPickerItemId)
      : undefined;

  return (
    <View style={styles.container}>
      {/* 1. Select Waste Category Section Header & Grid */}
      {isGridVisible && (
        <>
          <View style={styles.sectionHeader}>
            <CustomText
              fontFamily="plusBold"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.sectionTitle}
            >
              SELECT WASTE CATEGORY
            </CustomText>
          </View>

          {/* Category Grid (3 cols x 2 rows) */}
          <View style={styles.categoryGrid}>
            {WASTE_CATEGORIES.map(category => {
              const isSelected = category.id === selectedCategoryId;

              return (
                <TouchableOpacity
                  key={category.id}
                  activeOpacity={0.75}
                  style={[
                    styles.categoryCard,
                    { width: gridItemWidth(isTablet ? 3 : 2, CARD_GAP) },
                    isSelected && styles.categoryCardSelected,
                  ]}
                  onPress={() => onSelectCategory(category)}
                >
                  {/* Blue Round Check Badge on top right when selected */}
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <CustomIcon
                        Icon={ICONS.blueRoundCheck}
                        width={verticalScale(16)}
                        height={verticalScale(16)}
                      />
                    </View>
                  )}

                  {/* Icon Container with soft circular background */}
                  <CustomIcon
                    Icon={category.icon}
                    width={verticalScale(40)}
                    height={verticalScale(40)}
                  />

                  {/* Category Title */}
                  <CustomText
                    fontFamily="plusBold"
                    fontSize={11}
                    color={COLORS.darkblue}
                    style={styles.categoryTitle}
                    numberOfLines={1}
                  >
                    {category.title}
                  </CustomText>

                  {/* Category Subtitle */}
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={10}
                    color={COLORS.mutedText}
                    style={styles.categorySubtitle}
                    numberOfLines={1}
                  >
                    {category.subtitle}
                  </CustomText>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

      {/* 2. Your Items Section Header & Items List (Only shown when items exist) */}
      {items.length > 0 && (
        <>
          <View style={styles.itemsSectionHeader}>
            <CustomText
              fontFamily="plusBold"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.sectionTitle}
            >
              YOUR ITEMS
            </CustomText>

            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={COLORS.primaryBlue}
            >
              {`${items.length} ${items.length === 1 ? 'Item' : 'Items'}`}
            </CustomText>
          </View>

          {/* Items Cards */}
          <View style={styles.itemsListContainer}>
            {items.map(item => {
              const isMinusDisabled = items.length <= 1 && item.quantity <= 1;

              return (
                <View key={item.id} style={styles.itemCard}>
                  {/* Top Row: Title + Dropdown & Subtitle and Quantity Stepper */}
                  <View style={styles.itemTopRow}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.itemInfoTouchable}
                      onPress={() => setCategoryPickerItemId(item.id)}
                    >
                      <View style={styles.itemTitleRow}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={12}
                          color={COLORS.darkblue}
                        >
                          {item.title}
                        </CustomText>
                        <View style={styles.dropdownCaretBox}>
                          <CustomIcon
                            Icon={ICONS.dropdown}
                            width={verticalScale(11)}
                            height={verticalScale(11)}
                          />
                        </View>
                      </View>
                      <CustomText
                        fontFamily="plusRegular"
                        fontSize={9}
                        color={COLORS.secondaryText}
                        style={styles.itemSubtitle}
                      >
                        {item.subtitle}
                      </CustomText>
                    </TouchableOpacity>

                    {/* Quantity Counter Pill */}
                    <View style={styles.stepperContainer}>
                  <TouchableOpacity
                    activeOpacity={0.6}
                    hitSlop={8}
                    style={[
                      styles.stepperButton,
                      isMinusDisabled && styles.stepperButtonDisabled,
                    ]}
                    onPress={() => {
                      if (item.quantity === 1) {
                        if (items.length > 1) {
                          onRemoveItem(item.id);
                        }
                      } else {
                        onUpdateItemQuantity(item.id, -1);
                      }
                    }}
                    disabled={isMinusDisabled}
                  >
                    <CustomIcon
                      Icon={ICONS.minus}
                      width={verticalScale(8)}
                      height={verticalScale(8)}
                    />
                  </TouchableOpacity>

                  <View style={styles.stepperValueBox}>
                    <CustomText
                      fontFamily="plusSemiBold"
                      fontSize={12}
                      color={COLORS.darkblue}
                      style={styles.stepperValue}
                    >
                      {item.quantity}
                    </CustomText>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.6}
                    hitSlop={8}
                    style={styles.stepperButton}
                    onPress={() => onUpdateItemQuantity(item.id, 1)}
                  >
                    <CustomIcon
                      Icon={ICONS.blackPlus}
                      width={verticalScale(8)}
                      height={verticalScale(8)}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={styles.itemDivider}
              />

              {/* Add Photo Section */}
              <View style={styles.photoSection}>
                <View style={styles.photoHeaderRow}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={12}
                    color={COLORS.primaryText}
                  >
                    Add Photo
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={9}
                    color={COLORS.secondaryText}
                  >
                    Optional
                  </CustomText>
                </View>

                {/* Dashed Box / Photo Preview (Single or Multi) */}
                {(() => {
                  const itemPhotos =
                    item.photos && item.photos.length > 0
                      ? item.photos
                      : item.photoUri
                      ? [item.photoUri]
                      : [];

                  if (itemPhotos.length > 0) {
                    return (
                      <View style={styles.photosWrapper}>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.photosScrollContainer}
                        >
                          {itemPhotos.map((uri, photoIndex) => (
                            <View
                              key={`${uri}-${photoIndex}`}
                              style={styles.thumbnailWrapper}
                            >
                              <TouchableOpacity
                                activeOpacity={0.9}
                                style={styles.thumbnailTouchable}
                                onPress={() =>
                                  openPhotoViewer(itemPhotos, photoIndex)
                                }
                              >
                                <Image
                                  source={{ uri }}
                                  style={styles.thumbnailImage}
                                  resizeMode="cover"
                                />
                              </TouchableOpacity>

                              <TouchableOpacity
                                activeOpacity={0.7}
                                hitSlop={8}
                                style={styles.thumbnailRemoveBadge}
                                onPress={() => {
                                  if (onRemovePhoto) {
                                    onRemovePhoto(item.id, uri);
                                  }
                                }}
                              >
                                <CustomText
                                  fontFamily="plusBold"
                                  fontSize={9}
                                  color={COLORS.white}
                                >
                                  ✕
                                </CustomText>
                              </TouchableOpacity>
                            </View>
                          ))}

                          {/* Add More Photos Button */}
                          <TouchableOpacity
                            activeOpacity={0.7}
                            style={styles.addMorePhotosBox}
                            onPress={() => {
                              if (onPickPhoto) {
                                onPickPhoto(item.id);
                              }
                            }}
                          >
                            <CustomIcon
                              Icon={ICONS.addPicture}
                              width={verticalScale(16)}
                              height={verticalScale(16)}
                            />
                            <CustomText
                              fontFamily="plusRegular"
                              fontSize={10}
                              color={COLORS.secondaryText}
                            >
                              Add More
                            </CustomText>
                          </TouchableOpacity>
                        </ScrollView>
                      </View>
                    );
                  }

                  return (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.dashedPhotoBox}
                      onPress={() => {
                        if (onPickPhoto) {
                          onPickPhoto(item.id);
                        } else if (onToggleItemPhoto) {
                          onToggleItemPhoto(item.id);
                        }
                      }}
                    >
                      <View style={styles.dashedPhotoContent}>
                        <CustomIcon
                          Icon={ICONS.addPicture}
                          width={verticalScale(18)}
                          height={verticalScale(18)}
                        />
                        <CustomText
                          fontFamily="plusRegular"
                          fontSize={12}
                          color={COLORS.secondaryText}
                        >
                          Add Picture
                        </CustomText>
                      </View>
                    </TouchableOpacity>
                  );
                })()}
              </View>

              {/* Divider and Remove Product Button */}
              <View style={styles.cardDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.removeProductButton}
                onPress={() => onRemoveItem(item.id)}
              >
                <CustomIcon
                  Icon={ICONS.trashBinIcon}
                  width={verticalScale(14)}
                  height={verticalScale(14)}
                />
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={11}
                  color={COLORS.accentRed}
                  style={styles.removeProductText}
                >
                  Remove Product
                </CustomText>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* + Add Another Item Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.addAnotherButton}
        onPress={() => setCategoryPickerItemId('new')}
      >
        <CustomIcon
          Icon={ICONS.bluePlus}
          width={verticalScale(18)}
          height={verticalScale(18)}
        />
        <CustomText
          fontFamily="plusSemiBold"
          fontSize={11}
          color={COLORS.primaryBlue}
        >
          Add Another Item
        </CustomText>
      </TouchableOpacity>
    </>
  )}

  {/* Category Dropdown Modal */}
  <Modal
    visible={Boolean(categoryPickerItemId)}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={() => setCategoryPickerItemId(null)}
  >
    <View style={[styles.dropdownModalOverlay, sheetLayout.overlay]}>
      <Pressable
        style={styles.dropdownBackdrop}
        onPress={() => setCategoryPickerItemId(null)}
      />

      <View style={[styles.dropdownModalContent, sheetLayout.sheet]}>
        {/* Header with Title and Close Button */}
        <View style={styles.dropdownModalHeader}>
          <CustomText
            fontFamily="plusBold"
            fontSize={15}
            color={COLORS.primaryText}
          >
            {categoryPickerItemId === 'new'
              ? 'Select Item to Add'
              : 'Select Item Category'}
          </CustomText>
          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={10}
            onPress={() => setCategoryPickerItemId(null)}
            style={styles.dropdownCloseButton}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.secondaryText}
            >
              ✕
            </CustomText>
          </TouchableOpacity>
        </View>

        {/* List of categories: scrolls when the window is too short for all of them */}
        <ScrollView
          style={styles.dropdownList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {WASTE_CATEGORIES.map((cat, idx) => {
            const isSelected =
              categoryPickerItemId !== 'new' &&
              activePickerItem?.categoryId === cat.id;

            return (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.7}
                style={[
                  styles.dropdownCategoryRow,
                  idx > 0 && styles.dropdownCategoryBorder,
                  isSelected && styles.dropdownCategoryRowSelected,
                ]}
                onPress={() => {
                  if (categoryPickerItemId === 'new') {
                    onAddItem(cat);
                  } else if (categoryPickerItemId && onUpdateItemCategory) {
                    onUpdateItemCategory(categoryPickerItemId, cat);
                  }
                  setCategoryPickerItemId(null);
                }}
              >
                <View style={styles.dropdownIconCircle}>
                  <CustomIcon
                    Icon={cat.icon}
                    width={verticalScale(24)}
                    height={verticalScale(24)}
                  />
                </View>

                <View style={styles.dropdownTextCol}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={isSelected ? COLORS.primaryBlue : COLORS.darkblue}
                  >
                    {cat.title}
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={10}
                    color={COLORS.secondaryText}
                  >
                    {cat.subtitle}
                  </CustomText>
                </View>

                {isSelected && (
                  <CustomIcon
                    Icon={ICONS.blueRoundCheck}
                    width={verticalScale(18)}
                    height={verticalScale(18)}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  </Modal>

      {/* Full Screen Image Viewer Modal with Horizontal Slider */}
      <Modal
        visible={Boolean(viewerState && viewerState.photos.length > 0)}
        transparent={false}
        animationType="fade"
        onRequestClose={closePhotoViewer}
        statusBarTranslucent
      >
        <SafeAreaView
          edges={['top', 'bottom']}
          style={styles.fullScreenContainer}
        >
          <StatusBar barStyle="light-content" />

          {/* Header with Close Button and Page Badge */}
          <View style={styles.fullScreenHeader}>
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={12}
              style={styles.fullScreenCloseButton}
              onPress={closePhotoViewer}
            >
              <CustomText
                fontFamily="plusBold"
                fontSize={13}
                color={COLORS.white}
              >
                ✕
              </CustomText>
            </TouchableOpacity>

            {viewerState && viewerState.photos.length > 1 && (
              <View style={styles.fullScreenPageBadge}>
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={12}
                  color={COLORS.white}
                >
                  {`${viewerState.currentIndex + 1} / ${viewerState.photos.length}`}
                </CustomText>
              </View>
            )}

            <View style={{ width: verticalScale(34) }} />
          </View>

          {/* Swipeable FlatList Slider */}
          <View style={styles.fullScreenSliderContainer}>
            <FlatList
              ref={flatListRef}
              data={viewerState?.photos || []}
              keyExtractor={(uri, index) => `${uri}-${index}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={viewerState?.currentIndex || 0}
              getItemLayout={(_, index) => ({
                length: viewerWidth,
                offset: viewerWidth * index,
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
                  event.nativeEvent.contentOffset.x / viewerWidth,
                );
                if (
                  viewerState &&
                  newIndex >= 0 &&
                  newIndex < viewerState.photos.length &&
                  newIndex !== viewerState.currentIndex
                ) {
                  setViewerState(prev =>
                    prev ? { ...prev, currentIndex: newIndex } : null,
                  );
                }
              }}
              onMomentumScrollEnd={event => {
                const newIndex = Math.round(
                  event.nativeEvent.contentOffset.x / viewerWidth,
                );
                if (
                  viewerState &&
                  newIndex >= 0 &&
                  newIndex < viewerState.photos.length
                ) {
                  setViewerState(prev =>
                    prev ? { ...prev, currentIndex: newIndex } : null,
                  );
                }
              }}
              renderItem={({ item: photoUri }) => (
                <View style={[styles.fullScreenSlideItem, { width: viewerWidth }]}>
                  <Image
                    source={{ uri: photoUri }}
                    style={styles.fullScreenImage}
                    resizeMode="contain"
                  />
                </View>
              )}
            />

            {/* Left Nav Arrow Button (if index > 0) */}
            {viewerState &&
              viewerState.photos.length > 1 &&
              viewerState.currentIndex > 0 && (
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={[styles.fullScreenNavButton, styles.navButtonLeft]}
                  onPress={() => {
                    const prevIdx = viewerState.currentIndex - 1;
                    flatListRef.current?.scrollToIndex({
                      index: prevIdx,
                      animated: true,
                    });
                    setViewerState(prev =>
                      prev ? { ...prev, currentIndex: prevIdx } : null,
                    );
                  }}
                >
                  <CustomText
                    fontFamily="plusBold"
                    fontSize={22}
                    color={COLORS.white}
                  >
                    ‹
                  </CustomText>
                </TouchableOpacity>
              )}

            {/* Right Nav Arrow Button (if index < length - 1) */}
            {viewerState &&
              viewerState.photos.length > 1 &&
              viewerState.currentIndex < viewerState.photos.length - 1 && (
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={[styles.fullScreenNavButton, styles.navButtonRight]}
                  onPress={() => {
                    const nextIdx = viewerState.currentIndex + 1;
                    flatListRef.current?.scrollToIndex({
                      index: nextIdx,
                      animated: true,
                    });
                    setViewerState(prev =>
                      prev ? { ...prev, currentIndex: nextIdx } : null,
                    );
                  }}
                >
                  <CustomText
                    fontFamily="plusBold"
                    fontSize={22}
                    color={COLORS.white}
                  >
                    ›
                  </CustomText>
                </TouchableOpacity>
              )}
          </View>

          {/* Bottom Pagination Dots */}
          {viewerState && viewerState.photos.length > 1 && (
            <View style={styles.fullScreenPaginationContainer}>
              {viewerState.photos.map((_, dotIdx) => {
                const isActive = dotIdx === viewerState.currentIndex;
                return (
                  <TouchableOpacity
                    key={dotIdx}
                    activeOpacity={0.7}
                    hitSlop={8}
                    onPress={() => {
                      flatListRef.current?.scrollToIndex({
                        index: dotIdx,
                        animated: true,
                      });
                      setViewerState(prev =>
                        prev ? { ...prev, currentIndex: dotIdx } : null,
                      );
                    }}
                    style={[
                      styles.fullScreenDot,
                      isActive && styles.fullScreenDotActive,
                    ]}
                  />
                );
              })}
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default Step1ChooseWaste;

const styles = StyleSheet.create({
  itemDivider: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginTop: verticalScale(14),
  },
  container: {
    width: '100%',
  },
  sectionHeader: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(10),
  },
  sectionTitle: {
    letterSpacing: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  categoryCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(4),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: COLORS.primaryBlue,
    borderWidth: 1,
    backgroundColor: '#FAFBFD',
  },
  checkBadge: {
    position: 'absolute',
    top: verticalScale(6),
    right: horizontalScale(6),
  },
  categoryTitle: {
    marginTop: verticalScale(8),
    textAlign: 'center',
  },
  categorySubtitle: {
    marginTop: verticalScale(2),
    textAlign: 'center',
  },
  itemsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(10),
  },
  itemsListContainer: {
    gap: verticalScale(12),
  },
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    position: 'relative',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 10,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfoTouchable: {
    flex: 1,
    paddingRight: horizontalScale(12),
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  dropdownCaretBox: {
    marginTop: verticalScale(1),
  },
  itemSubtitle: {
    marginTop: verticalScale(2),
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.stroke,
    borderRadius: verticalScale(16),
    paddingHorizontal: horizontalScale(6),
    height: verticalScale(28),
    gap: horizontalScale(6),
  },
  stepperButton: {
    width: verticalScale(22),
    height: verticalScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonDisabled: {
    opacity: 0.35,
  },
  stepperValueBox: {
    minWidth: horizontalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperValue: {
    textAlign: 'center',
    includeFontPadding: false,
  },
  photoSection: {
    marginTop: verticalScale(16),
  },
  photoHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dashedPhotoBox: {
    marginTop: verticalScale(8),
    borderWidth: 1,
    borderColor: COLORS.tertairyText,
    borderStyle: 'dashed',
    borderRadius: verticalScale(10),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  dashedPhotoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  photoPreviewBox: {
    marginTop: verticalScale(8),
    height: verticalScale(160),
    borderRadius: verticalScale(12),
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  photoPreviewTouchable: {
    width: '100%',
    height: '100%',
  },
  photoPreviewImage: {
    width: '100%',
    height: '100%',
  },
  viewFullScreenBadge: {
    position: 'absolute',
    bottom: verticalScale(8),
    left: horizontalScale(8),
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: verticalScale(6),
  },
  removePhotoBadge: {
    position: 'absolute',
    top: verticalScale(8),
    right: horizontalScale(8),
    backgroundColor: 'rgba(0,0,0,0.65)',
    width: verticalScale(24),
    height: verticalScale(24),
    borderRadius: verticalScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  cardDivider: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(12),
  },
  removeProductButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(4),
  },
  removeProductText: {
    marginTop: verticalScale(1),
  },
  photosWrapper: {
    marginTop: verticalScale(8),
  },
  photosScrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  thumbnailWrapper: {
    width: verticalScale(74),
    height: verticalScale(74),
    borderRadius: verticalScale(10),
    position: 'relative',
  },
  thumbnailTouchable: {
    width: '100%',
    height: '100%',
    borderRadius: verticalScale(10),
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailRemoveBadge: {
    position: 'absolute',
    top: -verticalScale(5),
    right: -horizontalScale(5),
    backgroundColor: COLORS.accentRed,
    width: verticalScale(18),
    height: verticalScale(18),
    borderRadius: verticalScale(9),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    borderWidth: 1,
    borderColor: COLORS.white,
  },
  addMorePhotosBox: {
    width: verticalScale(74),
    height: verticalScale(74),
    borderRadius: verticalScale(10),
    borderWidth: 1,
    borderColor: COLORS.tertairyText,
    borderStyle: 'dashed',
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(4),
  },
  addAnotherButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(17),
    marginBottom: verticalScale(24),
    gap: horizontalScale(6),
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  fullScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
    zIndex: 10,
  },
  fullScreenCloseButton: {
    width: verticalScale(34),
    height: verticalScale(34),
    borderRadius: verticalScale(17),
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreenPageBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(6),
    borderRadius: verticalScale(14),
  },
  fullScreenSliderContainer: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  fullScreenSlideItem: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
  fullScreenNavButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -verticalScale(22),
    width: verticalScale(44),
    height: verticalScale(44),
    borderRadius: verticalScale(22),
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  navButtonLeft: {
    left: horizontalScale(14),
  },
  navButtonRight: {
    right: horizontalScale(14),
  },
  fullScreenPaginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingVertical: verticalScale(16),
    zIndex: 10,
  },
  fullScreenDot: {
    width: verticalScale(7),
    height: verticalScale(7),
    borderRadius: verticalScale(4),
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  fullScreenDotActive: {
    width: verticalScale(20),
    backgroundColor: COLORS.primaryBlue,
  },
  dropdownModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  dropdownBackdrop: {
    ...StyleSheet.absoluteFill,
  },
  dropdownModalContent: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: verticalScale(24),
    borderTopRightRadius: verticalScale(24),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(32),
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },
  dropdownModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(14),
    borderBottomWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  dropdownCloseButton: {
    padding: horizontalScale(6),
  },
  dropdownList: {
    marginTop: verticalScale(8),
    flexShrink: 1,
  },
  dropdownCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(8),
    borderRadius: verticalScale(12),
  },
  dropdownCategoryRowSelected: {
    backgroundColor: '#F8FAFC',
  },
  dropdownCategoryBorder: {
    borderTopWidth: 1,
    borderColor: '#F1F5F9',
  },
  dropdownIconCircle: {
    width: verticalScale(38),
    height: verticalScale(38),
    borderRadius: verticalScale(19),
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(12),
  },
  dropdownTextCol: {
    flex: 1,
  },
});

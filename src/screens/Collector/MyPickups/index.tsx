import React, { FC, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../../Assets/Icons';
import CustomIcon from '../../../Components/CustomIcon';
import { CustomText } from '../../../Components/CustomText';
import ImageViewerModal from '../../../Components/Modals/ImageViewerModal';
import NavigationMapModal, {
  DestinationInfo,
} from '../../../Components/Modals/NavigationMapModal';
import { useCollectorPickups } from '../../../Services/Apis/collector/getCollectorPickupsApi';
import type { PickupRequestItem } from '../../../Services/Apis/collector/types';
import { useRefreshOnFocus } from '../../../Services/useRefreshOnFocus';
import { CollectorMyPickupsScreenProps } from '../../../Typings/route';
import COLORS from '../../../Utilities/Colors';
import {
  deviceWidth,
  horizontalScale,
  verticalScale,
} from '../../../Utilities/Metrics';

const getImageSource = (img: any) => {
  if (typeof img === 'string') {
    return { uri: img };
  }
  return img;
};

const CollectorMyPickups: FC<CollectorMyPickupsScreenProps> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { myPickups, query } = useCollectorPickups('PENDING');
  useRefreshOnFocus(query.refetch);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const [viewerImages, setViewerImages] = useState<any[]>([]);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const [isViewerVisible, setIsViewerVisible] = useState(false);

  // Map Navigation Modal state
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationInfo | null>(null);

  // Responsive image layout matching screenshot
  const isSmallScreen = deviceWidth < 390;
  const [maxVisibleImages] = useState<number>(isSmallScreen ? 3 : 4);
  const [imageWidth] = useState<number>(isSmallScreen ? 92 : 75);
  const [imageHeight] = useState<number>(isSmallScreen ? 92 : 75);

  const handleViewDetails = (item: PickupRequestItem) => {
    navigation.navigate('collectorRequestDetails', { request: item });
  };

  const handleNavigate = (item: PickupRequestItem) => {
    setSelectedDestination({
      id: item.id,
      requestId: item.requestId,
      title: item.customerName || item.category,
      category: item.category,
      itemCount: item.itemCount,
      address: item.address,
      fullAddress: item.fullAddress || item.address,
      distance: item.distance,
      latitude: item.latitude,
      longitude: item.longitude,
    });
    setIsMapVisible(true);
  };

  const handleOpenViewer = (images: any[], initialIndex: number) => {
    setViewerImages(images);
    setViewerInitialIndex(initialIndex);
    setIsViewerVisible(true);
  };

  const handleCloseViewer = () => {
    setIsViewerVisible(false);
    setViewerImages([]);
    setViewerInitialIndex(0);
  };

  const renderPickupCard = ({ item }: { item: PickupRequestItem }) => {
    const totalImages = item.images ? item.images.length : 0;
    const displayedImages = item.images
      ? item.images.slice(0, maxVisibleImages)
      : [];
    const hasExtra = totalImages > maxVisibleImages;
    const extraCount = hasExtra ? totalImages - maxVisibleImages : 0;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleViewDetails(item)}
        style={styles.card}
      >
        {/* Top Row: ID & Badge */}
        <View style={styles.cardHeader}>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={12}
            color={COLORS.primaryText}
          >
            ID: {item.requestId}
          </CustomText>

          <View style={styles.badge}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={10}
              color={COLORS.primaryBlue}
            >
              {item.badge || 'New'}
            </CustomText>
          </View>
        </View>

        {/* Subtitle / Categories Info */}
        <CustomText
          fontFamily="plusMedium"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.categoryInfo}
        >
          {item.category} • {item.itemCount}
        </CustomText>

        {/* Address & Distance */}
        <View style={styles.addressRow}>
          <View style={styles.infoLeftItem}>
            <CustomIcon
              Icon={ICONS.greymappin}
              width={horizontalScale(14)}
              height={verticalScale(14)}
            />
            <CustomText
              fontFamily="plusMedium"
              fontSize={11}
              color={COLORS.secondaryText}
            >
              {item.address}
            </CustomText>
          </View>

          <View style={styles.distanceItem}>
            <CustomIcon
              Icon={ICONS.greynavigation}
              width={horizontalScale(14)}
              height={verticalScale(14)}
            />
            <CustomText
              fontFamily="plusMedium"
              fontSize={11}
              color={COLORS.secondaryText}
            >
              {item.distance}
            </CustomText>
          </View>
        </View>

        {/* Date & Time */}
        <View style={styles.dateTimeRow}>
          <CustomIcon
            Icon={ICONS.greyClock}
            width={horizontalScale(14)}
            height={verticalScale(14)}
          />
          <CustomText
            fontFamily="plusMedium"
            fontSize={11}
            color={COLORS.secondaryText}
          >
            {item.dateTime}
          </CustomText>
        </View>

        {/* Images Row */}
        {displayedImages.length > 0 && (
          <View
            style={[
              styles.imagesRow,
              displayedImages.length < maxVisibleImages &&
                styles.imagesRowStart,
            ]}
          >
            {displayedImages.map((img, index) => {
              const isLastWithExtra =
                hasExtra && index === maxVisibleImages - 1;

              return (
                <TouchableOpacity
                  key={`${item.id}-img-${index}`}
                  activeOpacity={0.8}
                  onPress={() => handleOpenViewer(item.images, index)}
                  style={[
                    styles.imageWrapper,
                    { width: imageWidth, height: imageHeight },
                  ]}
                >
                  <Image
                    source={getImageSource(img)}
                    style={[
                      styles.imageThumbnail,
                      { width: imageWidth, height: imageHeight },
                    ]}
                    resizeMode="cover"
                  />

                  {isLastWithExtra && (
                    <View style={styles.moreImagesOverlay}>
                      <CustomText
                        fontFamily="plusBold"
                        fontSize={18}
                        color={COLORS.white}
                      >
                        +{extraCount}
                      </CustomText>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Action Buttons Row matching screenshot */}
        <View style={styles.cardActionsRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handleViewDetails(item)}
            style={styles.viewDetailsButton}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={COLORS.primaryBlue}
            >
              View Detail
            </CustomText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleNavigate(item)}
            style={styles.navigateButton}
          >
            <CustomIcon
              Icon={ICONS.navigation}
              width={horizontalScale(18)}
              height={verticalScale(18)}
            />
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={COLORS.white}
            >
              Navigate
            </CustomText>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Screen Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          {(navigation.getState()?.type as string) !== 'tab' &&
            navigation.canGoBack() && (
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={10}
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <CustomIcon
                Icon={ICONS.backButton}
                width={horizontalScale(32)}
                height={verticalScale(32)}
              />
            </TouchableOpacity>
          )}

          <CustomText
            fontFamily="plusBold"
            fontSize={22}
            color={COLORS.primaryText}
            style={styles.headerTitle}
          >
            My Pickups
          </CustomText>
        </View>
      </View>

      {/* Content List of accepted pickups */}
      <FlatList
        data={myPickups}
        keyExtractor={item => item.id}
        renderItem={renderPickupCard}
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={5}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom:
              Math.max(insets.bottom, verticalScale(16)) + verticalScale(90),
          },
        ]}
        ListEmptyComponent={
          query.isLoading ? (
            <ActivityIndicator
              color={COLORS.primaryBlue}
              style={{ marginTop: verticalScale(40) }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <CustomIcon
                  Icon={ICONS.boxiso}
                  width={verticalScale(38)}
                  height={verticalScale(38)}
                />
              </View>
              <CustomText
                fontFamily="plusBold"
                fontSize={16}
                color={COLORS.primaryText}
                style={styles.emptyTitle}
              >
                {query.isError ? 'Could not load pickups' : 'No Pickups Yet'}
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.emptySubtitle}
              >
                {query.isError
                  ? 'Pull down to try again.'
                  : 'When customers book a pickup, it will appear here directly.'}
              </CustomText>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate('collectorHome' as any)}
                style={styles.emptyActionButton}
              >
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={12}
                  color={COLORS.white}
                >
                  Go to Home
                </CustomText>
              </TouchableOpacity>
            </View>
          )
        }
      />

      {/* Full-View Image Viewer Modal */}
      {isViewerVisible && (
        <ImageViewerModal
          visible={isViewerVisible}
          images={viewerImages}
          initialIndex={viewerInitialIndex}
          title="Pickup Photos"
          onClose={handleCloseViewer}
        />
      )}

      {/* Interactive Map Navigation Modal */}
      {isMapVisible && (
        <NavigationMapModal
          visible={isMapVisible}
          destination={selectedDestination}
          onClose={() => {
            setIsMapVisible(false);
            setSelectedDestination(null);
          }}
        />
      )}
    </SafeAreaView>
  );
};

export default CollectorMyPickups;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(10),
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  backButton: {
    marginRight: horizontalScale(8),
  },
  headerTitle: {
    textAlign: 'left',
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(6),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(16),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 10,
    marginBottom: verticalScale(14),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    backgroundColor: COLORS.softBlueBg,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(14),
  },
  categoryInfo: {
    marginTop: verticalScale(6),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(12),
  },
  infoLeftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  distanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    marginTop: verticalScale(8),
  },
  imagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(14),
  },
  imagesRowStart: {
    justifyContent: 'flex-start',
    gap: horizontalScale(10),
  },
  imageWrapper: {
    borderRadius: horizontalScale(10),
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F1F5F9',
  },
  imageThumbnail: {
    borderRadius: horizontalScale(10),
  },
  moreImagesOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: horizontalScale(10),
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  viewDetailsButton: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderRadius: horizontalScale(21),
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  navigateButton: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderRadius: horizontalScale(21),
    backgroundColor: COLORS.primaryBlue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(50),
    paddingHorizontal: horizontalScale(20),
  },
  emptyIconCircle: {
    width: verticalScale(60),
    height: verticalScale(60),
    borderRadius: verticalScale(30),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(12),
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: verticalScale(6),
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  emptyActionButton: {
    marginTop: verticalScale(16),
    backgroundColor: COLORS.primaryBlue,
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(10),
    borderRadius: horizontalScale(20),
  },
});

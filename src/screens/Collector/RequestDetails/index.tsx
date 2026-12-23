import React, { FC, useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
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
import { useCollectorPickup } from '../../../Services/Apis/collector/getCollectorPickupApi';
import {
  type PickupRequestItem,
  toPickupRequestItem,
} from '../../../Services/Apis/collector/types';
import { CollectorRequestDetailsScreenProps } from '../../../Typings/route';
import COLORS from '../../../Utilities/Colors';
import { formatOrderId } from '../../../Utilities/Formatters';
import { horizontalScale, verticalScale } from '../../../Utilities/Metrics';

const getImageSource = (img: any) => {
  if (typeof img === 'string') {
    return { uri: img };
  }
  return img;
};

const CollectorRequestDetails: FC<CollectorRequestDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const passedRequest: PickupRequestItem | undefined = route.params?.request;
  // Re-fetch so a pickup the customer cancelled meanwhile is not shown as collectable
  const { data: freshOrder } = useCollectorPickup(passedRequest?.id);
  const request: PickupRequestItem | undefined = freshOrder
    ? toPickupRequestItem(freshOrder)
    : passedRequest;
  const canMarkCollected = request?.status === 'accepted';

  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);

  // Map Navigation Modal state
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationInfo | null>(null);

  const displayId = formatOrderId(request?.requestId);
  const badgeText = request?.badge || '';
  const itemRows = request?.items ?? [];
  const categoryTitle = request?.category || 'E-Waste';
  const addressText = request?.fullAddress || request?.address || '';
  const dateTimeText = request?.timeSlot || request?.dateTime || '';

  const images = request?.images ?? [];

  const handleOpenPhotoViewer = (index: number) => {
    setViewerInitialIndex(index);
    setIsViewerVisible(true);
  };

  const handleNavigate = () => {
    setSelectedDestination({
      id: request?.id || '',
      requestId: displayId,
      title: request?.customerName || categoryTitle,
      category: categoryTitle,
      itemCount: request?.itemCount || '',
      address: request?.address || '',
      fullAddress: addressText,
      distance: request?.distance || '',
      latitude: request?.latitude ?? 0,
      longitude: request?.longitude ?? 0,
    });
    setIsMapVisible(true);
  };

  const handleMarkCollected = () => {
    navigation.navigate('collectorMarkCollected' as any, { request });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={() => navigation.goBack()}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={horizontalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        <CustomText
          fontFamily="plusBold"
          fontSize={18}
          color={COLORS.darkblue}
          style={styles.headerTitle}
        >
          Request Details
        </CustomText>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, verticalScale(14)) + verticalScale(80),
          },
        ]}
      >
        {/* Request ID & Badge */}
        <View style={styles.idCard}>
          <CustomText
            fontFamily="plusBold"
            fontSize={16}
            color={COLORS.darkblue}
          >
            {displayId}
          </CustomText>

          <View style={styles.badge}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={COLORS.primaryBlue}
            >
              {badgeText}
            </CustomText>
          </View>
        </View>

        {/* Section 1: PICKUP ITEM */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          PICKUP ITEM
        </CustomText>

        <View style={[styles.card, styles.itemsCard]}>
          {itemRows.map(row => (
            <View key={row.id} style={styles.pickupItemRow}>
              <CustomIcon
                Icon={row.Icon || ICONS.smartphone}
                width={horizontalScale(32)}
                height={verticalScale(32)}
              />

              <View style={styles.itemInfo}>
                <CustomText
                  fontFamily="plusBold"
                  fontSize={13}
                  color={COLORS.darkblue}
                >
                  {row.name}
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={11}
                  color={COLORS.secondaryText}
                  style={styles.itemSubtitle}
                >
                  {row.detail}
                </CustomText>
              </View>
            </View>
          ))}
        </View>

        {/* Customer */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          CUSTOMER
        </CustomText>
        <View style={[styles.card, styles.itemsCard]}>
          <CustomText
            fontFamily="plusBold"
            fontSize={13}
            color={COLORS.darkblue}
          >
            {request?.customerName || 'Customer'}
          </CustomText>
          {request?.customerPhone ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                Linking.openURL(`tel:${request.customerPhone}`).catch(() => {})
              }
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.primaryBlue}
              >
                {`Call ${request.customerPhone}`}
              </CustomText>
            </TouchableOpacity>
          ) : null}
          {request?.instructions ? (
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
            >
              {`Instructions: ${request.instructions}`}
            </CustomText>
          ) : null}
        </View>

        {/* Section 2: PICKUP DETAILS */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          PICKUP DETAILS
        </CustomText>

        <View style={styles.card}>
          {/* Address with Navigate Button */}
          <View style={styles.addressSectionRow}>
            <View style={styles.addressTextContainer}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={10}
                color={COLORS.secondaryText}
              >
                Address
              </CustomText>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={12}
                color={COLORS.darkblue}
                style={styles.detailValue}
              >
                {addressText}
              </CustomText>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={handleNavigate}
              style={styles.navigateButton}
            >
              <CustomIcon
                Icon={ICONS.blueNavigation}
                width={horizontalScale(12)}
                height={verticalScale(12)}
              />
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={11}
                color={COLORS.primaryBlue}
              >
                Navigate
              </CustomText>
            </TouchableOpacity>
          </View>

          {/* Date & Time */}
          <View style={styles.dateTimeContainer}>
            <CustomText
              fontFamily="plusRegular"
              fontSize={10}
              color={COLORS.secondaryText}
            >
              Date & time
            </CustomText>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={COLORS.darkblue}
              style={styles.detailValue}
            >
              {dateTimeText}
            </CustomText>
          </View>
        </View>

        {/* Section 3: PICTURES ADDED (2x2 Grid) */}
        {images.length > 0 && (
          <>
            <CustomText
              fontFamily="plusBold"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.sectionHeader}
            >
              PICTURES ADDED
            </CustomText>

            <View style={styles.picturesGrid}>
              {images.map((img, index) => (
                <TouchableOpacity
                  key={`picture-${index}`}
                  activeOpacity={0.9}
                  onPress={() => handleOpenPhotoViewer(index)}
                  style={styles.pictureCard}
                >
                  <Image
                    source={getImageSource(img)}
                    style={styles.pictureImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Actions Bar - Mark Collected without decline and accept state */}
      {canMarkCollected && (
        <View
          style={[
            styles.bottomActionBar,
            {
              paddingBottom: Math.max(insets.bottom, verticalScale(14)),
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleMarkCollected}
            style={styles.markCollectedButton}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.white}
            >
              Mark Collected
            </CustomText>
          </TouchableOpacity>
        </View>
      )}

      {/* Full-View Image Viewer Modal */}
      {isViewerVisible && (
        <ImageViewerModal
          visible={isViewerVisible}
          images={images}
          initialIndex={viewerInitialIndex}
          title="Pickup Photos"
          onClose={() => setIsViewerVisible(false)}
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

export default CollectorRequestDetails;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(10),
  },
  headerTitle: {
    textAlign: 'center',
  },
  headerSpacer: {
    width: horizontalScale(32),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(8),
  },
  idCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 6,
    elevation: 10,
  },
  badge: {
    backgroundColor: COLORS.softBlueBg,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(12),
  },
  sectionHeader: {
    letterSpacing: 0.8,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 6,
    elevation: 10,
  },
  itemsCard: {
    gap: verticalScale(10),
  },
  pickupItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemInfo: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },
  itemSubtitle: {
    marginTop: verticalScale(2),
  },
  addressSectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressTextContainer: {
    flex: 1,
    paddingRight: horizontalScale(10),
  },
  detailValue: {
    marginTop: verticalScale(3),
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: horizontalScale(16),
    backgroundColor: COLORS.softBlueBg,
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  dateTimeContainer: {
    marginTop: verticalScale(14),
  },
  picturesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: verticalScale(12),

  },
  pictureCard: {
    width: '48.5%',
    height: verticalScale(420),
    borderRadius: horizontalScale(10),
    overflow: 'hidden',
    backgroundColor: COLORS.offwhite,
  },
  pictureImage: {
    width: '100%',
    height: '100%',
  },
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 8,
  },
  markCollectedButton: {
    flex: 1,
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
});

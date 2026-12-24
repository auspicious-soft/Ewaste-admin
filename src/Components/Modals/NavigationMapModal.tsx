import React, { FC, Suspense, useEffect, useRef } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { WebMapHandle } from '../WebMap';

// Leaflet loads only when a map is opened
const WebMap = React.lazy(() => import('../WebMap'));
import { useResponsive } from '../../Utilities/Responsive';
import { useModalOverlayInset } from '../../Utilities/ModalLayout';
import { mapModalStyles } from './mapModalStyles';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import PrimaryButton from '../PrimaryButton';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

export type DestinationInfo = {
  id?: string;
  requestId?: string;
  title?: string;
  category?: string;
  itemCount?: string;
  address: string;
  fullAddress?: string;
  distance?: string;
  latitude?: number;
  longitude?: number;
};

type NavigationMapModalProps = {
  visible: boolean;
  destination: DestinationInfo | null;
  onClose: () => void;
};

const DEFAULT_COORDINATE = {
  latitude: 30.6942,
  longitude: 76.7214,
};

const NavigationMapModal: FC<NavigationMapModalProps> = ({
  visible,
  destination,
  onClose,
}) => {
  const overlayInset = useModalOverlayInset(24);
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const mapRef = useRef<WebMapHandle>(null);

  const targetCoordinate = {
    latitude: destination?.latitude || DEFAULT_COORDINATE.latitude,
    longitude: destination?.longitude || DEFAULT_COORDINATE.longitude,
  };

  // Escape closes the map (the Android back button in the app)
  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const handleRecenter = () => {
    mapRef.current?.centerOn(targetCoordinate);
  };

  const handleZoom = (type: 'in' | 'out') => {
    if (type === 'in') {
      mapRef.current?.zoomIn();
    } else {
      mapRef.current?.zoomOut();
    }
  };

  // Launch external Turn-by-Turn Navigation via Apple Maps / Google Maps
  const handleOpenExternalNavigation = () => {
    const lat = targetCoordinate.latitude;
    const lng = targetCoordinate.longitude;
    // On the web, Google Maps directions open in a new tab (the app opens a maps app)
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
  };

  if (!visible || !destination) return null;

  const displayId = destination.requestId || destination.title || 'Pickup';
  const displayAddress = destination.fullAddress || destination.address || 'Sector 68, Mohali';
  const displayDistance = destination.distance || '2.4 km';
  const categorySummary =
    destination.category && destination.itemCount
      ? `${destination.category} • ${destination.itemCount}`
      : 'E-Waste Pickup';

  const content = (
      <View style={[styles.container, isTablet && mapModalStyles.containerDesktop]}>
        {/* Real Interactive Map */}
        <Suspense fallback={null}>
        <WebMap
          ref={mapRef}
          style={styles.map}
          center={targetCoordinate}
          marker={targetCoordinate}
        />
        </Suspense>

        {/* Top Header */}
        <View
          style={[
            styles.topHeader,
            {
              paddingTop: insets.top + verticalScale(8),
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            hitSlop={10}
            onPress={onClose}
            style={styles.backButton}
          >
            <CustomIcon
              Icon={ICONS.backButton}
              width={verticalScale(32)}
              height={verticalScale(32)}
            />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <CustomText
              fontFamily="plusBold"
              fontSize={17}
              color={COLORS.primaryText}
              style={styles.headerTitle}
            >
              Pickup Navigation
            </CustomText>
            <CustomText
              fontFamily="plusMedium"
              fontSize={11}
              color={COLORS.secondaryText}
            >
              {displayDistance} away
            </CustomText>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        {/* Zoom Controls & Recenter */}
        <View style={styles.zoomControls}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.zoomButton}
            onPress={() => handleZoom('in')}
          >
            <CustomText
              fontFamily="plusBold"
              fontSize={20}
              color={COLORS.primaryText}
            >
              +
            </CustomText>
          </TouchableOpacity>

          <View style={styles.zoomDivider} />

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.zoomButton}
            onPress={() => handleZoom('out')}
          >
            <CustomText
              fontFamily="plusBold"
              fontSize={20}
              color={COLORS.primaryText}
            >
              −
            </CustomText>
          </TouchableOpacity>

          <View style={styles.zoomDivider} />

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.zoomButton}
            onPress={handleRecenter}
          >
            <CustomIcon
              Icon={ICONS.location}
              width={verticalScale(18)}
              height={verticalScale(18)}
            />
          </TouchableOpacity>
        </View>

        {/* Bottom Destination Card */}
        <View
          style={[
            styles.bottomCard,
            {
              paddingBottom: Math.max(insets.bottom, verticalScale(18)),
            },
          ]}
        >
          {/* Top Line: ID & Distance Pill */}
          <View style={styles.cardHeaderRow}>
            <View>
              <CustomText
                fontFamily="plusBold"
                fontSize={15}
                color={COLORS.primaryText}
              >
                {displayId}
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={11}
                color={COLORS.secondaryText}
                style={styles.categorySubtext}
              >
                {categorySummary}
              </CustomText>
            </View>

            <View style={styles.distanceBadge}>
              <CustomIcon
                Icon={ICONS.greynavigation}
                width={horizontalScale(12)}
                height={verticalScale(12)}
              />
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={11}
                color={COLORS.primaryBlue}
              >
                {displayDistance}
              </CustomText>
            </View>
          </View>

          {/* Address Line */}
          <View style={styles.locationRow}>
            <View style={styles.pinIconCircle}>
              <CustomIcon
                Icon={ICONS.greymappin}
                width={verticalScale(18)}
                height={verticalScale(18)}
              />
            </View>

            <View style={styles.locationTextWrapper}>
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={11}
                color={COLORS.secondaryText}
              >
                Destination Address
              </CustomText>

              <CustomText
                fontFamily="plusMedium"
                fontSize={13}
                color={COLORS.primaryText}
                style={styles.locationSubtext}
                numberOfLines={2}
              >
                {displayAddress}
              </CustomText>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <PrimaryButton
              title="Start Navigation"
              onPress={handleOpenExternalNavigation}
              bgColor={COLORS.primaryBlue}
              style={styles.navigateButton}
            />
          </View>
        </View>
      </View>
  );

  return (
    <Modal
      visible={visible}
      animationType={isTablet ? 'fade' : 'slide'}
      transparent={isTablet}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {isTablet ? (
        <View style={[mapModalStyles.desktopOverlay, overlayInset]}>{content}</View>
      ) : (
        content
      )}
    </Modal>
  );
};

export default NavigationMapModal;

const styles = StyleSheet.create({
  container: mapModalStyles.container,
  map: mapModalStyles.map,
  pinWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseHalo: {
    position: 'absolute',
    width: verticalScale(50),
    height: verticalScale(50),
    borderRadius: verticalScale(25),
    backgroundColor: 'rgba(59, 130, 246, 0.22)',
  },
  topHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(12),
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.strokeBorder,
    zIndex: 1000,
  },
  backButton: {
    padding: horizontalScale(4),
  },
  headerTitleContainer: {
    alignItems: 'center',
    gap: verticalScale(2),
  },
  headerTitle: {
    textAlign: 'center',
  },
  headerSpacer: {
    width: verticalScale(32),
  },
  zoomControls: {
    position: 'absolute',
    right: horizontalScale(16),
    bottom: verticalScale(220),
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(10),
    elevation: 5,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  zoomButton: {
    width: verticalScale(42),
    height: verticalScale(42),
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: COLORS.strokeBorder,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: horizontalScale(20),
    borderTopRightRadius: horizontalScale(20),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(18),
    elevation: 10,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  categorySubtext: {
    marginTop: verticalScale(2),
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    backgroundColor: COLORS.softBlueBg,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    borderRadius: horizontalScale(14),
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
    backgroundColor: '#F8FAFC',
    borderRadius: horizontalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  pinIconCircle: {
    width: verticalScale(34),
    height: verticalScale(34),
    borderRadius: verticalScale(17),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  locationTextWrapper: {
    flex: 1,
    marginLeft: horizontalScale(10),
  },
  locationSubtext: {
    marginTop: verticalScale(2),
  },
  actionsRow: {
    marginTop: verticalScale(4),
  },
  navigateButton: {
    width: '100%',
  },
});

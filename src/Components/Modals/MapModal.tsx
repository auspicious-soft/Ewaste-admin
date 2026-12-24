import React, { FC, Suspense, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import PrimaryButton from '../PrimaryButton';
import type { WebMapHandle } from '../WebMap';

// Leaflet loads only when a map is opened
const WebMap = React.lazy(() => import('../WebMap'));
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import { useResponsive } from '../../Utilities/Responsive';
import { useModalOverlayInset } from '../../Utilities/ModalLayout';
import { mapModalStyles } from './mapModalStyles';

type Coordinate = {
  latitude: number;
  longitude: number;
};

type MapModalProps = {
  visible: boolean;
  initialCoordinate?: Coordinate;
  initialLocationName?: string;
  onConfirm: (coordinate: Coordinate, locationName: string) => void;
  onClose: () => void;
};

const DEFAULT_COORDINATE: Coordinate = {
  latitude: 30.7046,
  longitude: 76.7179,
};

const LOCATING = 'Locating address...';

const MapModal: FC<MapModalProps> = ({
  visible,
  initialCoordinate = DEFAULT_COORDINATE,
  initialLocationName,
  onConfirm,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const overlayInset = useModalOverlayInset(24);

  const mapRef = useRef<WebMapHandle>(null);
  const debounceTimerRef = useRef<any>(null);

  const [coordinate, setCoordinate] = useState<Coordinate>(initialCoordinate);
  const [addressText, setAddressText] = useState<string>(
    initialLocationName && initialLocationName !== 'Select'
      ? initialLocationName
      : LOCATING,
  );

  // Escape closes the map (the Android back button in the app)
  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  // Reverse geocode to get the real address from coordinates
  const reverseGeocode = (lat: number, lng: number) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setAddressText(LOCATING);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
          { headers: { 'Accept-Language': 'en' } },
        );
        const data = await res.json();
        if (data && data.address) {
          const a = data.address;
          const road =
            a.road ||
            a.suburb ||
            a.neighbourhood ||
            a.residential ||
            a.street ||
            '';
          const city =
            a.city ||
            a.town ||
            a.village ||
            a.state_district ||
            a.county ||
            '';
          const state = a.state || '';
          const parts = [road, city, state].filter(Boolean);
          if (parts.length > 0) {
            setAddressText(parts.join(', '));
            return;
          }
          if (data.display_name) {
            const shortName = data.display_name
              .split(',')
              .slice(0, 3)
              .join(', ')
              .trim();
            setAddressText(shortName);
            return;
          }
        }
      } catch {
        // network error / fallback
      }
      setAddressText(`Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    }, 400);
  };

  // Cleanup geocode timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Update map when visible or initial coordinate changes
  useEffect(() => {
    if (!visible) return;

    if (
      initialCoordinate &&
      typeof initialCoordinate.latitude === 'number' &&
      typeof initialCoordinate.longitude === 'number'
    ) {
      setCoordinate(initialCoordinate);
      mapRef.current?.centerOn(initialCoordinate);

      if (!initialLocationName || initialLocationName === 'Select') {
        reverseGeocode(initialCoordinate.latitude, initialCoordinate.longitude);
      } else {
        setAddressText(initialLocationName);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    visible,
    initialCoordinate?.latitude,
    initialCoordinate?.longitude,
    initialLocationName,
  ]);

  // Tap on the map or drag the pin
  const selectCoordinate = (newCoord: Coordinate) => {
    setCoordinate(newCoord);
    reverseGeocode(newCoord.latitude, newCoord.longitude);
  };

  const handleRecenter = () => {
    mapRef.current?.centerOn(coordinate);
  };

  const handleZoom = (type: 'in' | 'out') => {
    if (type === 'in') {
      mapRef.current?.zoomIn();
    } else {
      mapRef.current?.zoomOut();
    }
  };

  const handleConfirm = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    const finalAddress =
      addressText && addressText !== LOCATING
        ? addressText
        : `Location (${coordinate.latitude.toFixed(4)}, ${coordinate.longitude.toFixed(4)})`;

    onConfirm(coordinate, finalAddress);
    onClose();
  };

  if (!visible) return null;

  const renderContent = () => (
    <View
      style={[
        mapModalStyles.container,
        isTablet && mapModalStyles.containerDesktop,
      ]}
    >
      {/* Real Interactive Map */}
      <Suspense fallback={null}>
      <WebMap
        ref={mapRef}
        style={mapModalStyles.map}
        center={initialCoordinate}
        marker={coordinate}
        draggableMarker
        onPress={selectCoordinate}
        onMarkerDragEnd={selectCoordinate}
      />
        </Suspense>

      {/* Header */}
      <View
        style={[
          mapModalStyles.topHeader,
          { paddingTop: insets.top + verticalScale(8) },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          hitSlop={10}
          onPress={onClose}
          style={mapModalStyles.backButton}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={verticalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        <CustomText
          fontFamily="plusBold"
          fontSize={17}
          color={COLORS.primaryText}
          style={mapModalStyles.headerTitle}
        >
          Pick Location on Map
        </CustomText>

        <View style={mapModalStyles.headerSpacer} />
      </View>

      {/* Zoom Controls & Recenter */}
      <View style={[mapModalStyles.zoomControls, styles.zoomPosition]}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={mapModalStyles.zoomButton}
          onPress={() => handleZoom('in')}
        >
          <CustomText fontFamily="plusBold" fontSize={20} color={COLORS.primaryText}>
            +
          </CustomText>
        </TouchableOpacity>

        <View style={mapModalStyles.zoomDivider} />

        <TouchableOpacity
          activeOpacity={0.8}
          style={mapModalStyles.zoomButton}
          onPress={() => handleZoom('out')}
        >
          <CustomText fontFamily="plusBold" fontSize={20} color={COLORS.primaryText}>
            −
          </CustomText>
        </TouchableOpacity>

        <View style={mapModalStyles.zoomDivider} />

        <TouchableOpacity
          activeOpacity={0.8}
          style={mapModalStyles.zoomButton}
          onPress={handleRecenter}
        >
          <CustomIcon
            Icon={ICONS.location}
            width={verticalScale(18)}
            height={verticalScale(18)}
          />
        </TouchableOpacity>
      </View>

      {/* Map Hint */}
      <View style={styles.hintBadge} pointerEvents="none">
        <CustomText fontFamily="plusMedium" fontSize={11} color={COLORS.primaryText}>
          Click the map or drag the pin to select location
        </CustomText>
      </View>

      {/* Bottom Location Card */}
      <View
        style={[
          mapModalStyles.bottomCard,
          { paddingBottom: Math.max(insets.bottom, verticalScale(20)) },
        ]}
      >
        <View style={styles.locationRow}>
          <View style={styles.pinIconCircle}>
            <CustomIcon
              Icon={ICONS.location}
              width={verticalScale(18)}
              height={verticalScale(18)}
            />
          </View>

          <View style={styles.locationTextWrapper}>
            <CustomText fontFamily="plusSemiBold" fontSize={13} color={COLORS.primaryText}>
              Selected Location
            </CustomText>

            {addressText === LOCATING ? (
              <ActivityIndicator
                size="small"
                color={COLORS.primaryBlue}
                style={styles.locatingLoader}
              />
            ) : (
              <CustomText
                fontFamily="plusRegular"
                fontSize={11}
                color={COLORS.secondaryText}
                style={styles.locationSubtext}
                numberOfLines={2}
              >
                {addressText}
              </CustomText>
            )}
          </View>
        </View>

        <PrimaryButton
          title="Confirm Location"
          onPress={handleConfirm}
          bgColor={COLORS.primaryBlue}
          style={styles.confirmButton}
        />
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
        <View style={[mapModalStyles.desktopOverlay, overlayInset]}>{renderContent()}</View>
      ) : (
        renderContent()
      )}
    </Modal>
  );
};

export default MapModal;

const styles = StyleSheet.create({
  zoomPosition: {
    bottom: verticalScale(175),
  },
  hintBadge: {
    position: 'absolute',
    bottom: verticalScale(155),
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(8),
    borderRadius: verticalScale(16),
    zIndex: 1000,
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
  } as any,
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  pinIconCircle: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(18),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationTextWrapper: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  locationSubtext: {
    marginTop: verticalScale(4),
  },
  locatingLoader: {
    alignSelf: 'flex-start',
    marginTop: verticalScale(4),
  },
  confirmButton: {
    marginTop: verticalScale(4),
  },
});

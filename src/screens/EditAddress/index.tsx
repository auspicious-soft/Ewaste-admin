import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import FONTS from '../../Assets/Fonts';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import PrimaryButton from '../../Components/PrimaryButton';
import MapModal from '../../Components/Modals/MapModal';
import SelectionPickerModal from '../../Components/Modals/SelectionPickerModal';
import { EditAddressScreenProps } from '../../Typings/route';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';

import { getErrorMessage } from '../../Utilities/Formatters';

import COLORS from '../../Utilities/Colors';
import indiaStatesCities from '../../Utilities/indiaStatesCities.json';
import { useResponsive } from '../../Utilities/Responsive';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';

const DEFAULT_COORDINATE = {
  latitude: 30.7046,
  longitude: 76.7179,
};

const EditAddress: FC<EditAddressScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<any>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, e => {
      if (Platform.OS === 'ios') {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (Platform.OS === 'ios') {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleInputFocus = (offset: number) => {
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: offset, animated: true });
    }, 120);
  };

  const { addresses, addAddress, updateAddress, deleteAddress } = useAddresses();
  const mode = route.params?.mode || 'edit';
  const isEditMode = mode === 'edit';
  const existingAddress = route.params?.address;

  // Form Fields
  const [addressLabel, setAddressLabel] = useState(
    existingAddress?.label || '',
  );
  const [houseNo, setHouseNo] = useState(existingAddress?.houseNo || '');
  const [sector, setSector] = useState(existingAddress?.sector || '');
  const [selectedState, setSelectedState] = useState(
    existingAddress?.state || '',
  );
  const [city, setCity] = useState(existingAddress?.city || '');
  const [pinCode, setPinCode] = useState(existingAddress?.pinCode || '');
  const [location, setLocation] = useState(existingAddress?.location || '');
  const [instructions, setInstructions] = useState(
    existingAddress?.instructions || '',
  );
  const [isDefault, setIsDefault] = useState(
    existingAddress?.isDefault ?? false,
  );
  const [coordinates, setCoordinates] = useState({
    latitude: existingAddress?.latitude || DEFAULT_COORDINATE.latitude,
    longitude: existingAddress?.longitude || DEFAULT_COORDINATE.longitude,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isStatePickerVisible, setIsStatePickerVisible] = useState(false);

  // Web: after a page refresh the URL only carries the address id, so fill the form from the saved list
  const hydratedFromListRef = useRef(Boolean(existingAddress?.label));
  useEffect(() => {
    if (hydratedFromListRef.current || !existingAddress?.id) {
      return;
    }
    const saved = addresses.find(item => item.id === existingAddress.id);
    if (!saved) {
      return;
    }
    hydratedFromListRef.current = true;
    setAddressLabel(saved.label || '');
    setHouseNo(saved.houseNo || '');
    setSector(saved.sector || '');
    setSelectedState(saved.state || '');
    setCity(saved.city || '');
    setPinCode(saved.pinCode || '');
    setLocation(saved.location || '');
    setInstructions(saved.instructions || '');
    setIsDefault(Boolean(saved.isSelected));
    if (saved.latitude && saved.longitude) {
      setCoordinates({ latitude: saved.latitude, longitude: saved.longitude });
    }
  }, [addresses, existingAddress?.id]);
  const [isCityPickerVisible, setIsCityPickerVisible] = useState(false);
  const { isTablet } = useResponsive();

  // Inline validation: one message under each field that needs fixing
  type FieldKey = 'label' | 'houseNo' | 'sector' | 'state' | 'city' | 'pinCode';
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const fieldOffsets = useRef<Partial<Record<FieldKey, number>>>({});
  const clearError = (key: FieldKey) =>
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  const trackOffset = (key: FieldKey) => (e: any) => {
    fieldOffsets.current[key] = e.nativeEvent.layout.y;
  };
  const renderError = (key: FieldKey) =>
    errors[key] ? (
      <View style={styles.errorRow}>
        <View style={styles.errorDot}>
          <CustomText fontFamily="plusBold" fontSize={9} color={COLORS.white}>
            !
          </CustomText>
        </View>
        <CustomText
          fontFamily="plusMedium"
          fontSize={11.5}
          color={COLORS.error}
          style={styles.errorText}
        >
          {errors[key]}
        </CustomText>
      </View>
    ) : null;

  const stateOptions = useMemo(
    () => indiaStatesCities.states.map(item => item.name),
    [],
  );

  const cityOptions = useMemo(() => {
    if (!selectedState) {
      return [];
    }
    const matchedState = indiaStatesCities.states.find(
      item => item.name.toLowerCase() === selectedState.trim().toLowerCase(),
    );
    return matchedState ? matchedState.cities : [];
  }, [selectedState]);

  const handleConfirmLocationFromModal = (
    coord: { latitude: number; longitude: number },
    locName: string,
  ) => {
    setCoordinates(coord);
    setLocation(locName);

    // Auto-populate sector, state, and city from the map location if empty
    if (locName && !locName.startsWith('Location (')) {
      const parts = locName.split(',').map(s => s.trim());
      if (parts.length >= 1 && !sector) {
        setSector(parts[0]);
      }

      let resolvedState = selectedState;
      if (!resolvedState) {
        const matchedStateObj = indiaStatesCities.states.find(stateObj =>
          parts.some(
            part => part.toLowerCase() === stateObj.name.toLowerCase(),
          ),
        );
        if (matchedStateObj) {
          resolvedState = matchedStateObj.name;
          setSelectedState(matchedStateObj.name);
        }
      }

      if (resolvedState && !city) {
        const stateEntry = indiaStatesCities.states.find(
          s => s.name.toLowerCase() === resolvedState.toLowerCase(),
        );
        const matchedCity = stateEntry?.cities.find(c =>
          parts.some(part => part.toLowerCase() === c.toLowerCase()),
        );
        if (matchedCity) {
          setCity(matchedCity);
        }
      }
    }
  };

  const handleSelectState = (stateName: string) => {
    clearError('state');
    if (stateName !== selectedState) {
      setSelectedState(stateName);
      setCity('');
    }
  };

  const handleOpenStatePicker = () => {
    Keyboard.dismiss();
    setIsStatePickerVisible(true);
  };

  const handleOpenCityPicker = () => {
    if (!selectedState) {
      return;
    }
    Keyboard.dismiss();
    setIsCityPickerVisible(true);
  };

  const handlePinCodeChange = (text: string) => {
    setPinCode(text.replace(/[^0-9]/g, '').slice(0, 6));
    clearError('pinCode');
  };

  const handleOpenMapModal = () => {
    Keyboard.dismiss();
    setIsMapModalVisible(true);
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    if (isSaving) {
      return;
    }

    const nextErrors: Partial<Record<FieldKey, string>> = {};
    if (!addressLabel.trim()) {
      nextErrors.label = 'Please enter a label, e.g. Home or Office.';
    }
    if (!houseNo.trim()) {
      nextErrors.houseNo = 'Please enter your house or flat number.';
    }
    if (!sector.trim()) {
      nextErrors.sector = 'Please enter your sector or area.';
    }
    if (!selectedState.trim()) {
      nextErrors.state = 'Please select your state.';
    }
    if (!city.trim()) {
      nextErrors.city = selectedState.trim()
        ? 'Please select your city.'
        : 'Select a state first, then your city.';
    }
    if (!pinCode.trim()) {
      nextErrors.pinCode = 'Please enter your pin code.';
    } else if (!/^\d{6}$/.test(pinCode.trim())) {
      nextErrors.pinCode = 'Pin code must be 6 digits.';
    }

    setErrors(nextErrors);
    const firstInvalid = (
      ['label', 'houseNo', 'sector', 'state', 'city', 'pinCode'] as FieldKey[]
    ).find(key => nextErrors[key]);
    if (firstInvalid) {
      const y = fieldOffsets.current[firstInvalid] ?? 0;
      scrollViewRef.current?.scrollTo({
        y: Math.max(y - verticalScale(12), 0),
        animated: true,
      });
      return;
    }

    const baseAddress = [
      houseNo.trim(),
      sector.trim(),
      city.trim(),
      selectedState.trim(),
    ]
      .filter(Boolean)
      .join(', ');
    const fullAddress = `${baseAddress} - ${pinCode.trim()}`;
    const resolvedLocation = location.trim() || fullAddress;

    const fields = {
      label: addressLabel.trim(),
      houseNo: houseNo.trim(),
      sector: sector.trim(),
      state: selectedState.trim(),
      city: city.trim(),
      pinCode: pinCode.trim(),
      location: resolvedLocation,
      instructions: instructions.trim(),
      address: fullAddress,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      isSelected: isDefault,
    };

    setIsSaving(true);
    try {
      if (isEditMode && existingAddress?.id) {
        await updateAddress({ id: existingAddress.id, ...fields });
      } else {
        await addAddress(fields);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Could not save address',
        message: getErrorMessage(error),
      });
      return;
    } finally {
      setIsSaving(false);
    }

    showToast({
      type: 'success',
      title: 'Success',
      message: isEditMode
        ? 'Address updated successfully!'
        : 'Address added successfully!',
    });
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (existingAddress?.id) {
                await deleteAddress(existingAddress.id);
              }
              showToast({
                type: 'success',
                title: 'Success',
                message: 'Address deleted successfully!',
              });
              navigation.goBack();
            } catch (error) {
              showToast({
                type: 'error',
                title: 'Could not delete address',
                message: getErrorMessage(error),
              });
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screenWrapper}>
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
            {isEditMode ? 'Edit Addresses' : 'Add Address'}
          </CustomText>
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                Math.max(insets.bottom, verticalScale(24)) +
                keyboardHeight +
                verticalScale(40),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          bounces={true}
          nestedScrollEnabled={true}
          overScrollMode="always"
        >
          {/* Address Label */}
          <View style={styles.fieldGroup} onLayout={trackOffset('label')}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Address Label
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={[styles.inputBox, !!errors.label && styles.boxError]}>
              <TextInput
                style={styles.input}
                value={addressLabel}
                onChangeText={text => {
                  setAddressLabel(text);
                  clearError('label');
                }}
                placeholder="e.g. Home, Office"
                placeholderTextColor={COLORS.mutedText}
                onFocus={() => handleInputFocus(0)}
              />
            </View>
            {renderError('label')}
          </View>

          {/* House/Flat No */}
          <View style={styles.fieldGroup} onLayout={trackOffset('houseNo')}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                House/Flat No
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={[styles.inputBox, !!errors.houseNo && styles.boxError]}>
              <TextInput
                style={styles.input}
                value={houseNo}
                onChangeText={text => {
                  setHouseNo(text);
                  clearError('houseNo');
                }}
                placeholder="e.g. House 12"
                placeholderTextColor={COLORS.mutedText}
                onFocus={() => handleInputFocus(verticalScale(50))}
              />
            </View>
            {renderError('houseNo')}
          </View>

          {/* Sector/Area */}
          <View style={styles.fieldGroup} onLayout={trackOffset('sector')}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Sector/Area
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={[styles.inputBox, !!errors.sector && styles.boxError]}>
              <TextInput
                style={styles.input}
                value={sector}
                onChangeText={text => {
                  setSector(text);
                  clearError('sector');
                }}
                placeholder="e.g. Sector 34"
                placeholderTextColor={COLORS.mutedText}
                onFocus={() => handleInputFocus(verticalScale(110))}
              />
            </View>
            {renderError('sector')}
          </View>

          <View style={isTablet ? styles.fieldRow : undefined}>
          {/* State Dropdown */}
          <View
            style={[styles.fieldGroup, isTablet && styles.fieldRowItem]}
            onLayout={trackOffset('state')}
          >
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                State
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenStatePicker}
              style={[styles.dropdownBox, !!errors.state && styles.boxError]}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={14}
                color={selectedState ? COLORS.primaryText : COLORS.mutedText}
                style={styles.dropdownText}
                numberOfLines={1}
              >
                {selectedState || 'Select State'}
              </CustomText>
              <CustomIcon
                Icon={ICONS.dropdown}
                width={verticalScale(14)}
                height={verticalScale(14)}
              />
            </TouchableOpacity>
            {renderError('state')}
          </View>

          {/* City Dropdown (Disabled until State is selected) */}
          <View
            style={[styles.fieldGroup, isTablet && styles.fieldRowItem]}
            onLayout={trackOffset('city')}
          >
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                City
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={!selectedState}
              onPress={handleOpenCityPicker}
              style={[
                styles.dropdownBox,
                !selectedState && styles.dropdownBoxDisabled,
                !!errors.city && styles.boxError,
              ]}
            >
              <CustomText
                fontFamily="plusRegular"
                fontSize={14}
                color={
                  !selectedState
                    ? COLORS.mutedText
                    : city
                    ? COLORS.primaryText
                    : COLORS.mutedText
                }
                style={styles.dropdownText}
                numberOfLines={1}
              >
                {!selectedState
                  ? 'Select state first'
                  : city || 'Select City'}
              </CustomText>
              <View style={!selectedState && styles.disabledIcon}>
                <CustomIcon
                  Icon={ICONS.dropdown}
                  width={verticalScale(14)}
                  height={verticalScale(14)}
                />
              </View>
            </TouchableOpacity>
            {renderError('city')}
          </View>
          </View>

          {/* Pin Code */}
          <View style={styles.fieldGroup} onLayout={trackOffset('pinCode')}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Pin Code
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={[styles.inputBox, !!errors.pinCode && styles.boxError]}>
              <TextInput
                style={styles.input}
                value={pinCode}
                onChangeText={handlePinCodeChange}
                placeholder="e.g. 160055"
                placeholderTextColor={COLORS.mutedText}
                keyboardType="number-pad"
                maxLength={6}
                onFocus={() => handleInputFocus(verticalScale(230))}
              />
            </View>
            {renderError('pinCode')}
          </View>

          {/* Select Location */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Select Location
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={styles.locationBox}>
              <TextInput
                style={styles.locationInput}
                value={location}
                onChangeText={setLocation}
                placeholder="Choose on map or type location"
                placeholderTextColor={COLORS.mutedText}
                onFocus={() => handleInputFocus(verticalScale(240))}
              />
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={8}
                onPress={handleOpenMapModal}
                style={styles.mapIconButton}
              >
                <CustomIcon
                  Icon={ICONS.location}
                  width={verticalScale(18)}
                  height={verticalScale(18)}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Instructions
              </CustomText>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                value={instructions}
                onChangeText={setInstructions}
                placeholder="Beware of dog."
                placeholderTextColor={COLORS.mutedText}
                onFocus={() => handleInputFocus(verticalScale(330))}
              />
            </View>
          </View>

          {/* Checkbox: Set as default address */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsDefault(prev => !prev)}
            style={styles.checkboxRow}
          >
            <View
              style={[styles.checkbox, isDefault && styles.checkboxActive]}
            >
              {isDefault && (
                <CustomIcon
                  Icon={ICONS.checkIcon}
                  width={verticalScale(12)}
                  height={verticalScale(12)}
                />
              )}
            </View>
            <CustomText
              fontFamily="plusRegular"
              fontSize={13}
              color={COLORS.secondaryText}
            >
              Set as default address
            </CustomText>
          </TouchableOpacity>

          {/* Save Address Button */}
          <PrimaryButton
            title="Save Address"
            onPress={handleSave}
            loading={isSaving}
            bgColor={COLORS.primaryBlue}
            style={styles.saveButton}
          />

          {/* Delete Address Button (Visible only in Edit Mode) */}
          {isEditMode && (
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={10}
              onPress={handleDelete}
              style={styles.deleteButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.accentRed}
              >
                Delete Address
              </CustomText>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Full Map Modal */}
      <MapModal
        visible={isMapModalVisible}
        initialCoordinate={coordinates}
        initialLocationName={
          location && location !== 'Select' ? location : undefined
        }
        onConfirm={handleConfirmLocationFromModal}
        onClose={() => setIsMapModalVisible(false)}
      />

      {/* State Picker Modal */}
      <SelectionPickerModal
        visible={isStatePickerVisible}
        title="Select State"
        items={stateOptions}
        selectedValue={selectedState}
        searchPlaceholder="Search state or union territory..."
        emptyText="No matching state found"
        onSelect={handleSelectState}
        onClose={() => setIsStatePickerVisible(false)}
      />

      {/* City Picker Modal */}
      <SelectionPickerModal
        visible={isCityPickerVisible}
        title={selectedState ? `Select City (${selectedState})` : 'Select City'}
        items={cityOptions}
        selectedValue={city}
        searchPlaceholder="Search city..."
        emptyText="No matching city found"
        onSelect={value => {
          setCity(value);
          clearError('city');
        }}
        onClose={() => setIsCityPickerVisible(false)}
      />
    </View>
  );
};

export default EditAddress;

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
  },
  fieldGroup: {
    marginBottom: verticalScale(16),
  },
  fieldRow: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  fieldRowItem: {
    flex: 1,
    minWidth: 0,
  },
  boxError: {
    borderColor: COLORS.error,
    backgroundColor: '#FEF2F2',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(6),
    gap: horizontalScale(6),
  },
  errorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  inputBox: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  dropdownBox: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownBoxDisabled: {
    backgroundColor: COLORS.fadeWhite,
  },
  dropdownText: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    marginRight: horizontalScale(8),
  },
  disabledIcon: {
    opacity: 0.45,
  },
  locationBox: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationInput: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
    paddingVertical: 0,
    marginRight: horizontalScale(8),
  },
  mapIconButton: {
    padding: horizontalScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(20),
    gap: horizontalScale(10),
  },
  checkbox: {
    width: verticalScale(18),
    height: verticalScale(18),
    borderRadius: verticalScale(4),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    backgroundColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: COLORS.primaryBlue,
    borderColor: COLORS.primaryBlue,
  },
  saveButton: {
    marginTop: verticalScale(4),
  },
  deleteButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(20),
    paddingVertical: verticalScale(8),
  },
});

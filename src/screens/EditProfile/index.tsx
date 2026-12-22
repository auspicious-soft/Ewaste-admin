import React, {
  ComponentRef,
  FC,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import FONTS from '../../Assets/Fonts';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import {
  ImageViewerModal,
  MapModal,
  ProfilePictureModal,
  SelectionPickerModal,
} from '../../Components/Modals';
import PrimaryButton from '../../Components/PrimaryButton';
import { useAppSelector } from '../../Redux/store';
import { saveProfile } from '../../Services/Apis/profile/updateProfileApi';

import { getErrorMessage } from '../../Utilities/Formatters';

import { EditProfileScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import indiaStatesCities from '../../Utilities/indiaStatesCities.json';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';

const EditProfile: FC<EditProfileScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const isOnboarding = Boolean((route?.params as any)?.isOnboarding);
  const [isSaving, setIsSaving] = useState(false);
  // Purpose: Pre-fill form fields from Redux `userSlice` and save updates back via API / Redux
  const currentUser = useAppSelector(state => state.user.user);
  const reduxRole = useAppSelector(state => state.user.role);

  const isCollector =
    (route?.params as any)?.role === 'collector' ||
    (route?.params as any)?.isCollector ||
    (!(route?.params as any)?.role && reduxRole === 'collector');

  const [firstName, setFirstName] = useState(currentUser?.firstName || '');
  const [lastName, setLastName] = useState(currentUser?.lastName || '');
  const [mobileNumber, setMobileNumber] = useState<string>(
    currentUser?.mobileNumber || '',
  );
  const [avatarUri, setAvatarUri] = useState<string | null>(
    currentUser?.avatar ?? null,
  );
  const [isPhotoModalVisible, setIsPhotoModalVisible] = useState(false);
  const [isPhotoViewerVisible, setIsPhotoViewerVisible] = useState(false);
  const [sector, setSector] = useState<string>(currentUser?.sector || '');
  const [selectedState, setSelectedState] = useState<string>(
    currentUser?.state || '',
  );
  const [city, setCity] = useState<string>(currentUser?.city || '');
  const [pinCode, setPinCode] = useState<string>(currentUser?.pinCode || '');
  const [location, setLocation] = useState<string>(
    (route?.params as any)?.location || currentUser?.location || '',
  );
  const [coordinates, setCoordinates] = useState(
    currentUser?.coordinates || {
      latitude: 30.7046,
      longitude: 76.7179,
    },
  );
  // Only send coordinates the collector actually has or picked, never the map's default
  const [hasPickedLocation, setHasPickedLocation] = useState(
    Boolean(currentUser?.coordinates),
  );
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [isStatePickerVisible, setIsStatePickerVisible] = useState(false);
  const [isCityPickerVisible, setIsCityPickerVisible] = useState(false);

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

  // Fill the form once, when the profile is first available. Re-filling on every profile
  // update (background refresh) would overwrite what the user is typing.
  const isFormFilledRef = useRef(false);
  useEffect(() => {
    if (!currentUser || isFormFilledRef.current) {
      return;
    }
    isFormFilledRef.current = true;
    if (currentUser.firstName) {
      setFirstName(currentUser.firstName);
    }
    if (currentUser.lastName) {
      setLastName(currentUser.lastName);
    }
    if (currentUser.mobileNumber) {
      setMobileNumber(currentUser.mobileNumber);
    }
    if (currentUser.avatar !== undefined) {
      setAvatarUri(currentUser.avatar ?? null);
    }
    if (currentUser.sector !== undefined) {
      setSector(currentUser.sector ?? '');
    }
    if (currentUser.state !== undefined) {
      setSelectedState(currentUser.state ?? '');
    }
    if (currentUser.city !== undefined) {
      setCity(currentUser.city ?? '');
    }
    if (currentUser.pinCode !== undefined) {
      setPinCode(currentUser.pinCode ?? '');
    }
    if (currentUser.location && !(route?.params as any)?.location) {
      setLocation(currentUser.location);
    }
    if (currentUser.coordinates) {
      setCoordinates(currentUser.coordinates);
      setHasPickedLocation(true);
    }
  }, [currentUser, route?.params]);

  const handleOpenMapModal = () => {
    Keyboard.dismiss();
    setIsMapModalVisible(true);
  };

  const handleConfirmLocationFromModal = (
    coord: { latitude: number; longitude: number },
    locName: string,
  ) => {
    setCoordinates(coord);
    setHasPickedLocation(true);
    setLocation(locName);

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
  };

  const handlePickImage = async () => {
    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });

      if (
        response.assets &&
        response.assets.length > 0 &&
        response.assets[0].uri
      ) {
        setAvatarUri(response.assets[0].uri);
      }
    } catch (error) {
      console.log('Image picker error:', error);
    }
  };

  const handleDeleteImage = () => {
    if (!avatarUri) {
      showToast({
        type: 'info',
        title: 'Notice',
        message: 'Default placeholder image is already active.',
      });
      return;
    }
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setAvatarUri(null),
        },
      ],
    );
  };

  const handleCameraPress = () => {
    if (avatarUri) {
      setIsPhotoModalVisible(true);
    } else {
      handlePickImage();
    }
  };

  const handleViewPhoto = () => {
    setIsPhotoViewerVisible(true);
  };

  const handleEditFromModal = () => {
    setIsPhotoModalVisible(false);
    setTimeout(() => {
      handlePickImage();
    }, 350);
  };

  const handleDeleteFromModal = () => {
    setIsPhotoModalVisible(false);
    setTimeout(() => {
      handleDeleteImage();
    }, 350);
  };

  const handleSave = async () => {
    Keyboard.dismiss();

    if (!firstName.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'First name is required.',
      });
      return;
    }
    if (!lastName.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Last name is required.',
      });
      return;
    }
    if (isCollector && !sector.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Sector/Area is required.',
      });
      return;
    }
    if (isCollector && !pinCode.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Pin Code is required.',
      });
      return;
    }
    if (isCollector && !/^\d{6}$/.test(pinCode.trim())) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter a valid 6-digit Pin Code.',
      });
      return;
    }
    if (isCollector && !selectedState.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'State is required.',
      });
      return;
    }
    if (isCollector && !city.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'City is required.',
      });
      return;
    }

    if (isSaving) {
      return;
    }

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(isCollector
        ? {
            area: sector.trim(),
            state: selectedState.trim(),
            city: city.trim(),
            pinCode: pinCode.trim(),
            ...(hasPickedLocation
              ? { lat: coordinates.latitude, lng: coordinates.longitude }
              : {}),
          }
        : {}),
    };

    setIsSaving(true);
    try {
      await saveProfile(isCollector ? 'collector' : 'user', payload, {
        uri: avatarUri,
        changed: avatarUri !== (currentUser?.avatar ?? null),
      });
      showToast({
        type: 'success',
        title: 'Success',
        message: isOnboarding
          ? 'Your profile is all set!'
          : 'Profile updated successfully!',
      });
      navigation.goBack();
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Could not save profile',
        message: getErrorMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* Header */}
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
          {isOnboarding ? 'Complete Your Profile' : 'Edit Profile'}
        </CustomText>
      </View>

      <KeyboardAvoidingView
        style={styles.flexContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'android' &&
              keyboardHeight > 0 && {
                paddingBottom: verticalScale(24) + keyboardHeight,
              },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          bounces={true}
          overScrollMode="always"
        >
          {/* Avatar Section */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatarWrapper}>
              <TouchableOpacity activeOpacity={0.9} onPress={handleViewPhoto}>
                <FastImage
                  source={
                    avatarUri ? { uri: avatarUri } : IMAGES.placeholderImage
                  }
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </TouchableOpacity>

              {/* Camera Icon Badge */}
              <TouchableOpacity
                activeOpacity={0.8}
                hitSlop={8}
                onPress={handleCameraPress}
                style={styles.cameraBadge}
              >
                <CustomIcon
                  Icon={ICONS.cameraIcon}
                  width={verticalScale(32)}
                  height={verticalScale(32)}
                  
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* First Name Field */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                First Name
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                placeholderTextColor={COLORS.placeholder}
              />
            </View>
          </View>

          {/* Last Name Field */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Last Name
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                placeholderTextColor={COLORS.placeholder}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollTo({
                      y: verticalScale(160),
                      animated: true,
                    });
                  }, 120);
                }}
              />
            </View>
          </View>

          {/* Mobile Number Field */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
              >
                Mobile Number
              </CustomText>
              <CustomText
                fontFamily="plusMedium"
                fontSize={12}
                color={COLORS.error}
              >
                {' *'}
              </CustomText>
            </View>
            <View style={styles.phoneInputBox}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={14}
                color={COLORS.secondaryText}
                style={styles.countryCodeText}
              >
                {currentUser?.countryCode || '+91'}
              </CustomText>
              <View style={styles.divider} />
              <TextInput
                style={styles.input}
                value={mobileNumber}
                onChangeText={setMobileNumber}
                editable={false}
                placeholder="Mobile Number"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="phone-pad"
              />
              <View style={styles.verifiedIconContainer}>
                <CustomIcon
                  Icon={ICONS.verificationIcon}
                  width={verticalScale(18)}
                  height={verticalScale(18)}
                />
              </View>
            </View>
          </View>

          {/* Collector Location Fields (Collector Only) */}
          {isCollector && (
            <>
              {/* Sector/Area & Pin Code Side-by-Side Row */}
              <View style={styles.rowFields}>
                <View style={styles.halfFieldGroup}>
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
                  <View style={styles.inputBox}>
                    <TextInput
                      style={styles.input}
                      value={sector}
                      onChangeText={setSector}
                      placeholder="e.g. Sector 34"
                      placeholderTextColor={COLORS.placeholder}
                    />
                  </View>
                </View>

                <View style={styles.halfFieldGroup}>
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
                  <View style={styles.inputBox}>
                    <TextInput
                      style={styles.input}
                      value={pinCode}
                      onChangeText={handlePinCodeChange}
                      placeholder="e.g. 160055"
                      placeholderTextColor={COLORS.placeholder}
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                  </View>
                </View>
              </View>

              {/* State Dropdown */}
              <View style={styles.fieldGroup}>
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
                  style={styles.locationBox}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={14}
                    color={
                      selectedState ? COLORS.secondaryText : COLORS.placeholder
                    }
                    style={styles.locationText}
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
              </View>

              {/* City Dropdown (Disabled until State is selected) */}
              <View style={styles.fieldGroup}>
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
                    styles.locationBox,
                    !selectedState && styles.dropdownBoxDisabled,
                  ]}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={14}
                    color={
                      !selectedState
                        ? COLORS.mutedText
                        : city
                        ? COLORS.secondaryText
                        : COLORS.placeholder
                    }
                    style={styles.locationText}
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
              </View>

              {/* Select Location Field */}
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
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleOpenMapModal}
                  style={styles.locationBox}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={14}
                    color={location ? COLORS.secondaryText : COLORS.placeholder}
                    style={styles.locationText}
                    numberOfLines={1}
                  >
                    {location || 'Select'}
                  </CustomText>
                  <CustomIcon
                    Icon={ICONS.location}
                    width={verticalScale(18)}
                    height={verticalScale(18)}
                  />
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>

        {/* Bottom Save Changes Button */}
        <View
          style={[
            styles.bottomContainer,
            { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
          ]}
        >
          <PrimaryButton
            title={isOnboarding ? 'Continue' : 'Save Changes'}
            onPress={handleSave}
            loading={isSaving}
            bgColor={COLORS.primaryBlue}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Interactive Map Modal for Location Selection */}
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
        onSelect={setCity}
        onClose={() => setIsCityPickerVisible(false)}
      />

      {/* Profile Photo Options Dropdown Sheet Modal */}
      <ProfilePictureModal
        visible={isPhotoModalVisible}
        onClose={() => setIsPhotoModalVisible(false)}
        onEdit={handleEditFromModal}
        onDelete={handleDeleteFromModal}
      />

      {/* Full Screen Photo Viewer Modal */}
      <ImageViewerModal
        visible={isPhotoViewerVisible}
        imageSource={avatarUri ? { uri: avatarUri } : IMAGES.placeholderImage}
        title="Profile Photo"
        onClose={() => setIsPhotoViewerVisible(false)}
      />
    </SafeAreaView>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  flexContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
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
    flexGrow: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(24),
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(24),
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: verticalScale(180),
    height: verticalScale(180),
    borderRadius: verticalScale(90),
    backgroundColor: COLORS.fadeWhite,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: verticalScale(10),
    right: verticalScale(10),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    borderRadius:verticalScale(90)

  },
  fieldGroup: {
    marginBottom: verticalScale(16),
  },
  rowFields: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    marginBottom: verticalScale(16),
  },
  halfFieldGroup: {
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
    borderColor: COLORS.fadeWhite,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    justifyContent: 'center',
  },
  phoneInputBox: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.fadeWhite,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeText: {
    marginRight: horizontalScale(10),
  },
  divider: {
    width: 1,
    height: verticalScale(18),
    backgroundColor: COLORS.divider,
    marginRight: horizontalScale(10),
  },
  input: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.secondaryText,
    paddingVertical: 0,
  },
  verifiedIconContainer: {
    marginLeft: horizontalScale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    backgroundColor: COLORS.white,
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
  locationText: {
    flex: 1,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    marginRight: horizontalScale(8),
  },
  dropdownBoxDisabled: {
    backgroundColor: COLORS.fadeWhite,
  },
  disabledIcon: {
    opacity: 0.45,
  },
});

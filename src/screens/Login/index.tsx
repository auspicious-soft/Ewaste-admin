import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Keyboard,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import IMAGES from '../../Assets/Images';
import CountryPickerModal, {
  DEFAULT_COUNTRY,
  SelectedCountry,
} from '../../Components/CountryPickerModal';
import CustomInput from '../../Components/CustomInput';
import { CustomText } from '../../Components/CustomText';
import { KeyboardAvoidingContainer } from '../../Components/KeyBoardScrollView';
import PrimaryButton from '../../Components/PrimaryButton';
import { getFCMTokenForRequest } from '../../Firebase/NotificationService';
import { useAppDispatch } from '../../Redux/store';
import { setRole as setUserRole } from '../../Redux/userSlice';
import { userAuthApi } from '../../Services/Apis/auth/loginApi';

import { SignInScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

const SHIMMER_DURATION_MS = 800;
const SHIMMER_LOOPS = 2;

const Login: FC<SignInScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] =
    useState<SelectedCountry>(DEFAULT_COUNTRY);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [role, setRole] = useState<'user' | 'collector'>(
    route.params?.role ?? 'user',
  );
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [isShimmering, setIsShimmering] = useState(false);

  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const shimmerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shimmerLoopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (route.params?.role) {
      setRole(route.params.role);
    }
  }, [route.params?.role]);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) {
        clearTimeout(shimmerTimerRef.current);
      }
      shimmerLoopRef.current?.stop();
    };
  }, []);

  const triggerRoleShimmer = () => {
    if (shimmerTimerRef.current) {
      clearTimeout(shimmerTimerRef.current);
    }
    shimmerLoopRef.current?.stop();
    shimmerAnim.setValue(0);
    setIsShimmering(true);

    const loop = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: SHIMMER_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      { iterations: SHIMMER_LOOPS },
    );
    shimmerLoopRef.current = loop;
    loop.start();

    shimmerTimerRef.current = setTimeout(() => {
      shimmerLoopRef.current?.stop();
      shimmerAnim.setValue(0);
      setIsShimmering(false);
    }, SHIMMER_DURATION_MS * SHIMMER_LOOPS);
  };

  const isCollector = role === 'collector';

  const handleMobileChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digitsOnly);
    if (error) {
      setError('');
    }
  };

  const handleToggleRole = () => {
    if (isLoading || isShimmering) {
      return;
    }
    Keyboard.dismiss();
    if (error) {
      setError('');
    }
    setRole(prev => (prev === 'collector' ? 'user' : 'collector'));
    triggerRoleShimmer();
  };

  const handleLogin = async () => {
    if (isLoading) {
      return;
    }
    Keyboard.dismiss();
    if (mobileNumber.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    const submittedRole = role;
    dispatch(setUserRole(submittedRole));

    let authToken = '';
    try {
      setIsLoading(true);
      const fcmToken = await getFCMTokenForRequest();
      const res = await userAuthApi({
        role: submittedRole === 'collector' ? 'COLLECTOR' : 'USER',
        phoneNumber: Number(mobileNumber),
        fcmToken,
      });
      if (!res.success) {
        setError(res.message || 'Failed to log in. Please try again.');
        return;
      }
      authToken = res.data?.token ?? '';
      if (!authToken) {
        setError('Authentication token missing. Please try again.');
        return;
      }
      // The OTP token only authorises /verify-otp: it is passed to the OTP screen
      // and must not mark the app as logged in.
    } catch (err: any) {
      setError(err?.message || 'Failed to log in. Please try again.');
      return;
    } finally {
      setIsLoading(false);
    }

    navigation.navigate('otpVerification', {
      mobileNumber,
      countryCode: selectedCountry.dialCode,
      role: submittedRole,
      token: authToken,
    });
  };

  const handleOpenTerms = () => {
    Keyboard.dismiss();
    navigation.navigate('termsPrivacy', { initialTab: 'terms' });
  };

  const handleOpenPrivacy = () => {
    Keyboard.dismiss();
    navigation.navigate('termsPrivacy', { initialTab: 'privacy' });
  };

  const shimmerWidth = Math.max(windowWidth * 0.55, 180);
  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-shimmerWidth, windowWidth + shimmerWidth],
  });
  const skeletonPulseOpacity = shimmerAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 1, 0.6],
  });

  const renderSkeletonBlock = (style: any) => (
    <Animated.View
      style={[styles.skeletonBase, style, { opacity: skeletonPulseOpacity }]}
    >
      <Animated.View
        style={[
          styles.shimmerSweep,
          {
            width: shimmerWidth,
            transform: [{ translateX: shimmerTranslateX }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0)',
            'rgba(255, 255, 255, 0.8)',
            'rgba(255, 255, 255, 0)',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
    </Animated.View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <KeyboardAvoidingContainer
        backgroundColor={COLORS.white}
        bounce={false}
        style={styles.scrollContent}
      >
        <View style={styles.imageContainer}>
          <Image
            source={IMAGES.loginBackground}
            resizeMode="cover"
            style={styles.heroImage}
          />
        </View>

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
          ]}
        >
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={24}
            color={COLORS.primaryText}
            style={styles.title}
          >
            Account Login
          </CustomText>

          <CustomText
            fontFamily="plusRegular"
            fontSize={13}
            lineHeight={20}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            Hey, Please enter your details below to securely log in and access
            your account.
          </CustomText>

          <CustomInput
            label="Mobile Number"
            required
            type="phone"
            placeholder="Enter your number"
            value={mobileNumber}
            onChangeText={handleMobileChange}
            disabled={isLoading}
            maxLength={10}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            error={error}
            baseStyle={styles.inputWrapper}
            textColor={COLORS.secondaryText}
            leftComponent={
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={6}
                disabled={isLoading}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowCountryPicker(true);
                }}
                style={styles.countryCodeContainer}
              >
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={14}
                  color={COLORS.secondaryText}
                >
                  {selectedCountry.dialCode}
                </CustomText>
                <View style={styles.countryCodeDivider} />
              </TouchableOpacity>
            }
          />

          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.helperText}
          >
            We will send a verification code to this number.
          </CustomText>

          <PrimaryButton
            title="Login"
            loading={isLoading}
            onPress={handleLogin}
            bgColor={COLORS.primaryBlue}
            style={styles.loginButton}
          />

          <View style={[styles.collectorRow, isLoading && styles.disabledRow]}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={13}
              color={COLORS.darkblue}
            >
              {isCollector ? 'Are you a user?' : 'Are you a collector?'}
            </CustomText>
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              disabled={isLoading}
              onPress={handleToggleRole}
              style={styles.collectorLinkButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={13}
                color={COLORS.primaryBlue}
              >
                {isCollector ? 'Login as user' : 'Login as collector'}
              </CustomText>
            </TouchableOpacity>
          </View>

          <View style={styles.footerDivider} />

          <View style={styles.legalRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              disabled={isLoading}
              onPress={handleOpenTerms}
              style={styles.legalLinkButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={10}
                color={COLORS.primaryBlue}
              >
                Terms of Service
              </CustomText>
            </TouchableOpacity>

            <CustomText
              fontFamily="plusSemiBold"
              fontSize={10}
              color={COLORS.primaryBlue}
            >
              •
            </CustomText>

            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              disabled={isLoading}
              onPress={handleOpenPrivacy}
              style={styles.legalLinkButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={10}
                color={COLORS.primaryBlue}
              >
                Privacy Policy
              </CustomText>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingContainer>

      {/* Full-screen skeleton shimmer while switching User <-> Collector */}
      {isShimmering && (
        <View style={[styles.skeletonOverlay, { paddingTop: insets.top }]}>
          {renderSkeletonBlock(styles.skeletonHero)}

          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
            ]}
          >
            {renderSkeletonBlock(styles.skeletonTitle)}
            {renderSkeletonBlock(styles.skeletonSubtitleLine1)}
            {renderSkeletonBlock(styles.skeletonSubtitleLine2)}

            {renderSkeletonBlock(styles.skeletonLabel)}
            {renderSkeletonBlock(styles.skeletonInput)}
            {renderSkeletonBlock(styles.skeletonHelper)}

            {renderSkeletonBlock(styles.skeletonButton)}
            {renderSkeletonBlock(styles.skeletonRoleLink)}

            <View style={styles.footerDivider} />
            {renderSkeletonBlock(styles.skeletonLegal)}
          </View>
        </View>
      )}

      <CountryPickerModal
        visible={showCountryPicker}
        selectedCountry={selectedCountry}
        onSelect={setSelectedCountry}
        onClose={() => setShowCountryPicker(false)}
      />
    </SafeAreaView>
  );
};

export default Login;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageContainer: {
    flex: 1,
    borderTopLeftRadius: horizontalScale(30),
    borderTopRightRadius: horizontalScale(30),
    overflow: 'hidden',
    backgroundColor: COLORS.darkblue,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  sheet: {
    marginTop: -horizontalScale(30),
    backgroundColor: COLORS.white,
    borderTopLeftRadius: horizontalScale(24),
    borderTopRightRadius: horizontalScale(24),
    paddingTop: verticalScale(26),
    paddingHorizontal: horizontalScale(20),
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: verticalScale(8),
    paddingHorizontal: horizontalScale(8),
  },
  inputWrapper: {
    marginTop: verticalScale(20),
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  countryCodeDivider: {
    width: 1,
    height: verticalScale(18),
    backgroundColor: COLORS.divider,
  },
  helperText: {
    marginTop: verticalScale(12),
  },
  loginButton: {
    marginTop: verticalScale(16),
  },
  collectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(16),
    gap: horizontalScale(8),
  },
  disabledRow: {
    opacity: 0.5,
  },
  collectorLinkButton: {
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.primaryBlue,
    paddingBottom: verticalScale(1),
  },
  footerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(12),
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
  },
  legalLinkButton: {
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.primaryBlue,
    paddingBottom: verticalScale(1),
  },
  skeletonOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.white,
    zIndex: 20,
  },
  skeletonBase: {
    backgroundColor: '#E5E9F0',
    overflow: 'hidden',
  },
  shimmerSweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  shimmerGradient: {
    flex: 1,
  },
  skeletonHero: {
    flex: 1,
    borderTopLeftRadius: horizontalScale(30),
    borderTopRightRadius: horizontalScale(30),
  },
  skeletonTitle: {
    alignSelf: 'center',
    width: '52%',
    height: verticalScale(26),
    borderRadius: horizontalScale(8),
  },
  skeletonSubtitleLine1: {
    alignSelf: 'center',
    width: '86%',
    height: verticalScale(14),
    borderRadius: horizontalScale(6),
    marginTop: verticalScale(12),
  },
  skeletonSubtitleLine2: {
    alignSelf: 'center',
    width: '64%',
    height: verticalScale(14),
    borderRadius: horizontalScale(6),
    marginTop: verticalScale(6),
  },
  skeletonLabel: {
    width: '34%',
    height: verticalScale(12),
    borderRadius: horizontalScale(6),
    marginTop: verticalScale(22),
  },
  skeletonInput: {
    width: '100%',
    height: verticalScale(48),
    borderRadius: horizontalScale(10),
    marginTop: verticalScale(8),
  },
  skeletonHelper: {
    width: '62%',
    height: verticalScale(12),
    borderRadius: horizontalScale(6),
    marginTop: verticalScale(12),
  },
  skeletonButton: {
    width: '100%',
    height: verticalScale(48),
    borderRadius: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  skeletonRoleLink: {
    alignSelf: 'center',
    width: '56%',
    height: verticalScale(16),
    borderRadius: horizontalScale(6),
    marginTop: verticalScale(16),
  },
  skeletonLegal: {
    alignSelf: 'center',
    width: '44%',
    height: verticalScale(12),
    borderRadius: horizontalScale(6),
  },
});

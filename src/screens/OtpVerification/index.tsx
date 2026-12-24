import React, { FC, useEffect, useState } from 'react';
import {
  Image,
  Keyboard,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { KeyboardAvoidingContainer } from '../../Components/KeyBoardScrollView';
import OtpInput from '../../Components/OtpInput';
import PrimaryButton from '../../Components/PrimaryButton';
import { getFCMTokenForRequest } from '../../Firebase/NotificationService';
import { useAppDispatch } from '../../Redux/store';
import { setCredentials } from '../../Redux/userSlice';
import { userAuthApi } from '../../Services/Apis/auth/loginApi';
import { verifyOtpApi } from '../../Services/Apis/auth/verifyOtpApi';
import { toUserProfile } from '../../Services/Apis/profile/types';
import { queryClient } from '../../Services/Apis/api';
import { saveStoredCredentials } from '../../Utilities/Storage';
import { OtpVerificationScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type VerificationStatus = 'idle' | 'success' | 'error';

const RESEND_TIMEOUT_SECONDS = 30;

const formatMobileDisplay = (digits: string) => {
  const cleaned = digits.replace(/\D/g, '');
  if (cleaned.length <= 5) {
    return cleaned;
  }
  return `${cleaned.slice(0, 5)} ${cleaned.slice(5, 10)}`;
};

const OtpVerification: FC<OtpVerificationScreenProps> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  // Short-lived OTP token from /user-auth (replaced on resend)
  const [authToken, setAuthToken] = useState(route.params?.token || '');
  const [isResending, setIsResending] = useState(false);
  // First login without a name -> ask for it on Edit Profile
  const [needsProfile, setNeedsProfile] = useState(false);
  const countryCode = route.params?.countryCode ?? '+91';
  const rawMobile = route.params?.mobileNumber ?? '';
  const role = route.params?.role ?? 'user';
  const cleanedMobile = rawMobile.replace(/\D/g, '').slice(0, 10);
  const formattedMobile = formatMobileDisplay(cleanedMobile);

  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_TIMEOUT_SECONDS);

  useEffect(() => {
    if (status === 'success' || secondsLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, status]);

  useEffect(() => {
    if (status !== 'success') {
      return;
    }

    const timer = setTimeout(() => {
      const isCollectorRole = role === 'collector';
      const rootNav = (navigation.getParent() as any) ?? navigation;

      try {
        const stackName = isCollectorRole ? 'collectorStack' : 'mainStack';
        const tabsRoute = isCollectorRole
          ? {
              name: 'collectorTabs',
              params: { screen: 'collectorHome' },
            }
          : { name: 'tabs', params: { screen: 'home' } };
        rootNav.reset({
          index: 0,
          routes: [
            {
              name: stackName,
              state: {
                index: needsProfile ? 1 : 0,
                routes: needsProfile
                  ? [
                      tabsRoute,
                      {
                        name: 'editProfile',
                        params: { role, isOnboarding: true },
                      },
                    ]
                  : [tabsRoute],
              },
            },
          ],
        });
      } catch {
        if (isCollectorRole) {
          (navigation.navigate as any)('collectorStack', {
            screen: 'collectorTabs',
            params: { screen: 'collectorHome' },
          });
        } else {
          (navigation.navigate as any)('mainStack', {
            screen: 'tabs',
            params: { screen: 'home' },
          });
        }
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [navigation, needsProfile, role, status]);

  const handleOtpChange = (code: string) => {
    setOtp(code);
    if (status === 'error' || error) {
      setStatus('idle');
      setError('');
    }
  };

  const handleVerify = async () => {
    if (isVerifying) {
      return;
    }
    Keyboard.dismiss();

    if (otp.length === 0) {
      setStatus('error');
      setError('Please enter the verification code.');
      return;
    }
    if (otp.length !== 6) {
      setStatus('error');
      setError('Please enter the complete 6-digit code.');
      return;
    }

    const tokenToUse = authToken;

    if (!tokenToUse) {
      setStatus('error');
      setError('Session token missing. Please login again.');
      return;
    }

    try {
      setIsVerifying(true);
      const fcmToken = await getFCMTokenForRequest();
      const res = await verifyOtpApi(
        { otp: Number(otp), fcmToken },
        tokenToUse,
        role === 'collector' ? 'COLLECTOR' : 'USER',
      );
      if (!res.success) {
        setStatus('error');
        setError(res.message || 'Incorrect code. Try again');
        return;
      }
      const userData = res.data;
      if (!userData?.token) {
        setStatus('error');
        setError('Login token missing. Please try again.');
        return;
      }
      const profile = toUserProfile(userData);
      const credentialsPayload = {
        accessToken: userData.token,
        role: profile.role,
        user: profile,
      };
      // Drop anything cached for a previous account on this device
      queryClient.clear();
      await saveStoredCredentials(credentialsPayload);
      dispatch(setCredentials(credentialsPayload));
      setNeedsProfile(!profile.firstName || !profile.lastName);
      setError('');
      setStatus('success');
    } catch (err: any) {
      setStatus('error');
      setError(err?.message || 'Incorrect code. Try again');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (isResending) {
      return;
    }
    Keyboard.dismiss();
    setOtp('');
    setError('');
    setStatus('idle');

    try {
      setIsResending(true);
      const fcmToken = await getFCMTokenForRequest();
      const res = await userAuthApi({
        role: role === 'collector' ? 'COLLECTOR' : 'USER',
        phoneNumber: Number(cleanedMobile),
        fcmToken,
      });
      if (!res.success || !res.data?.token) {
        setStatus('error');
        setError(res.message || 'Could not resend the code. Try again.');
        return;
      }
      setAuthToken(res.data.token);
    } catch (err: any) {
      setStatus('error');
      setError(err?.message || 'Could not resend the code. Try again.');
      return;
    } finally {
      setIsResending(false);
    }

    setSecondsLeft(RESEND_TIMEOUT_SECONDS);
  };

  const handleBack = () => {
    Keyboard.dismiss();
    navigation.goBack();
  };

  const isVerified = status === 'success';
  const showResendAction = status === 'error' || secondsLeft === 0;
  const formattedTimer = `0:${secondsLeft.toString().padStart(2, '0')}`;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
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

          <TouchableOpacity
            activeOpacity={0.8}
            hitSlop={10}
            onPress={handleBack}
            style={styles.backButton}
          >
            <CustomIcon Icon={ICONS.backIcon} width={32} height={32} />
          </TouchableOpacity>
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
            Enter Verification Code
          </CustomText>

          <CustomText
            fontFamily="plusRegular"
            fontSize={13}
            lineHeight={22}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            {`Please enter the 6-digit code we sent to ${countryCode} ${formattedMobile}.`}
          </CustomText>

          <OtpInput
            value={otp}
            onChange={handleOtpChange}
            onSubmit={isVerified ? undefined : handleVerify}
            error={error}
            disabled={isVerified}
            style={styles.otpWrapper}
          />

          <PrimaryButton
            title={isVerified ? 'Verified' : 'Verify'}
            loading={isVerifying}
            onPress={isVerified ? () => {} : handleVerify}
            bgColor={COLORS.primaryBlue}
            leftIcon={
              isVerified ? (
                <CustomIcon
                  Icon={ICONS.checkIcon}
                  width={verticalScale(16)}
                  height={verticalScale(16)}
                />
              ) : undefined
            }
            style={styles.verifyButton}
          />

          {isVerified ? (
            <View style={styles.successFooter}>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.centeredText}
              >
                Taking you to home...
              </CustomText>

              <CustomText
                fontFamily="plusSemiBold"
                fontSize={13}
                color={COLORS.secondaryText}
                style={styles.loggedInText}
              >
                {`Logged in as ${countryCode}${cleanedMobile}`}
              </CustomText>
            </View>
          ) : (
            <View style={styles.actionsFooter}>
              {showResendAction ? (
                <View style={styles.resendRow}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={COLORS.secondaryText}
                  >
                    {"Didn't get the code? "}
                  </CustomText>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    hitSlop={8}
                    onPress={handleResend}
                    style={styles.resendLinkButton}
                  >
                    <CustomText
                      fontFamily="plusSemiBold"
                      fontSize={13}
                      color={COLORS.primaryBlue}
                    >
                      Resend
                    </CustomText>
                  </TouchableOpacity>
                </View>
              ) : (
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={13}
                  color={COLORS.secondaryText}
                  style={styles.centeredText}
                >
                  {`Resend in ${formattedTimer}`}
                </CustomText>
              )}

              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={8}
                onPress={handleBack}
                style={styles.updateNumberButton}
              >
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={13}
                  color={COLORS.secondaryText}
                >
                  Update mobile number
                </CustomText>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingContainer>
    </SafeAreaView>
  );
};

export default OtpVerification;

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
    minHeight: verticalScale(260),
    borderTopLeftRadius: horizontalScale(30),
    borderTopRightRadius: horizontalScale(30),
    overflow: 'hidden',
    backgroundColor: COLORS.darkblue,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: verticalScale(10),
    left: horizontalScale(10),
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
  },
  otpWrapper: {
    marginTop: verticalScale(16),
  },
  verifyButton: {
    marginTop: verticalScale(18),
  },
  successFooter: {
    marginTop: verticalScale(16),
    alignItems: 'center',
    gap: verticalScale(8),
  },
  loggedInText: {
    textAlign: 'center',
    marginTop: verticalScale(12),
  },
  actionsFooter: {
    marginTop: verticalScale(16),
    alignItems: 'center',
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
  },
  resendLinkButton: {
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.primaryBlue,
  },
  updateNumberButton: {
    marginTop: verticalScale(16),
    alignSelf: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.secondaryText,
    paddingBottom: verticalScale(1),
  },
  centeredText: {
    textAlign: 'center',
  },
});

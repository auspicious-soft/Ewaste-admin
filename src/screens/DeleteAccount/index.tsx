import React, { FC, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { useAppSelector } from '../../Redux/store';
import { deleteAccount } from '../../Services/Apis/profile/deleteAccountApi';

import { getErrorMessage } from '../../Utilities/Formatters';

import { getUserFullName } from '../../Utilities/UserHelpers';
import { DeleteAccountScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

const USER_DELETION_ITEMS = [
  'Your profile and mobile number',
  'Your saved addresses',
  'Your pickup history and amounts received',
  'Your notifications',
];

const COLLECTOR_DELETION_ITEMS = [
  'Your profile and mobile number',
  'Your job history and earnings',
  'Your active requests and collection records',
  'Your notifications',
];

const DeleteAccount: FC<DeleteAccountScreenProps> = ({ navigation, route }) => {
  const currentUser = useAppSelector(state => state.user.user);
  const reduxRole = useAppSelector(state => state.user.role);
  const name = getUserFullName(currentUser, reduxRole);
  const [isDeleting, setIsDeleting] = useState(false);

  const isCollector =
    (route?.params as any)?.role === 'collector' ||
    (route?.params as any)?.isCollector ||
    (!(route?.params as any)?.role && reduxRole === 'collector');

  const userName = name;
  const userPhone = currentUser?.mobileNumber
    ? `${currentUser.countryCode || '+91'} ${currentUser.mobileNumber}`
    : '';
  const deletionItems = isCollector
    ? COLLECTOR_DELETION_ITEMS
    : USER_DELETION_ITEMS;

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteAccount(isCollector ? 'collector' : 'user');
              showToast({
                type: 'success',
                title: 'Account Deleted',
                message:
                  'Your account has been deleted. You can sign up again with the same mobile number at any time.',
              });
              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: 'authStack',
                    params: { screen: 'signIn' },
                  },
                ],
              });
            } catch (e: any) {
              console.log('Error deleting account:', e);
              showToast({
                type: 'error',
                title: 'Error',
                message: getErrorMessage(
                  e,
                  'Failed to delete account. Please try again.',
                ),
              });
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      {/* Top Header */}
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
          Delete Account
        </CustomText>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <View style={styles.bannerIconWrapper}>
            <CustomIcon
              Icon={ICONS.whiteExclamatory}
              width={verticalScale(33)}
              height={verticalScale(32)}
            />
          </View>

          <View style={styles.bannerTextWrapper}>
            <CustomText
              fontFamily="plusBold"
              fontSize={13}
              color={COLORS.primaryText}
            >
              This action is permanent.
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.bannerSubtitle}
            >
              Once you delete your account, it cannot be undone.
            </CustomText>
          </View>
        </View>

        {/* Section 1: User Profile Summary */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          YOUR ACCOUNT
        </CustomText>

        <View style={[styles.card, styles.profileRow]}>
          <FastImage
            source={
              currentUser?.avatar ? { uri: currentUser.avatar } : IMAGES.avatar
            }
            style={styles.avatar}
            resizeMode="cover"
          />
          <View style={styles.userTextContainer}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.primaryText}
            >
              {userName}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.userPhone}
            >
              {` `}
              {userPhone}
            </CustomText>
          </View>
        </View>

        {/* Section 2: Items To Be Deleted */}
        <CustomText
          fontFamily="plusBold"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.sectionTitle}
        >
          WHAT WILL BE DELETED
        </CustomText>

        <View style={styles.card}>
          {deletionItems.map((item, index) => (
            <View
              key={index}
              style={[styles.itemRow, index > 0 && styles.itemRowSpacing]}
            >
              <CustomIcon
                Icon={ICONS.redCross}
                width={verticalScale(20)}
                height={verticalScale(20)}
              />
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.itemText}
              >
                {item}
              </CustomText>
            </View>
          ))}
        </View>

        {/* Disclaimer Note */}
        <CustomText
          fontFamily="plusRegular"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.disclaimerText}
        >
          You will be logged out, and process to delete you account will start.
          It will take around 48 hours to delete your account.
        </CustomText>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          {/* Delete Account Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleDeleteAccount}
            disabled={isDeleting}
            style={styles.deleteButton}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={COLORS.accentRed} />
            ) : (
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.accentRed}
              >
                Delete Account
              </CustomText>
            )}
          </TouchableOpacity>

          {/* Keep My Account Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.goBack()}
            disabled={isDeleting}
            style={styles.keepButton}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.white}
            >
              Keep My Account
            </CustomText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DeleteAccount;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
  },

  backButton: {
    padding: horizontalScale(2),
  },

  headerTitle: {
    textAlign: 'center',
  },

  headerSpacer: {
    width: verticalScale(32),
  },

  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(32),
  },

  warningBanner: {
    backgroundColor: COLORS.fadeRed,
    borderWidth: 1,
    borderColor: COLORS.accentRed,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(12),
  },

  bannerIconWrapper: {
    marginRight: horizontalScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },

  bannerTextWrapper: {
    flex: 1,
  },

  bannerSubtitle: {
    marginTop: verticalScale(2),
  },

  sectionTitle: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
    letterSpacing: 1,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 10,
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: verticalScale(36),
    height: verticalScale(36),
    borderRadius: verticalScale(20),
  },

  userTextContainer: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },

  userPhone: {
    marginTop: verticalScale(3),
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },

  itemRowSpacing: {
    marginTop: verticalScale(14),
  },

  itemText: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },

  disclaimerText: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(40),
    lineHeight: verticalScale(18),
  },

  buttonsContainer: {
    width: '100%',
  },

  deleteButton: {
    width: '100%',
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.accentRed,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(12),
  },

  keepButton: {
    width: '100%',
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
});

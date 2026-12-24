import React, { FC, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import IMAGES from '../../Assets/Images';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { ImageViewerModal, LogoutModal } from '../../Components/Modals';
import { useAppSelector } from '../../Redux/store';
import { getUserFullName } from '../../Utilities/UserHelpers';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';

import { useProfileSync } from '../../Services/Apis/profile/getProfileApi';
import { logout } from '../../Services/Apis/profile/logoutApi';

import {
  CollectorProfileScreenProps,
  ProfileScreenProps,
} from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  onPress: () => void;
}

type ProfileProps = (
  | Partial<ProfileScreenProps>
  | Partial<CollectorProfileScreenProps>
) & {
  navigation: any;
  route?: any;
  role?: 'user' | 'collector';
};

const Profile: FC<ProfileProps> = ({ navigation, route, role }) => {
  const insets = useSafeAreaInsets();
  useProfileSync();
  // Purpose: Read logged-in user details from Redux `userSlice` instead of static screen constants
  const currentUser = useAppSelector(state => state.user.user);
  const reduxRole = useAppSelector(state => state.user.role);
  const fullNameFromRedux = getUserFullName(currentUser, reduxRole);
  const { selectedAddress } = useAddresses();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [isPhotoViewerVisible, setIsPhotoViewerVisible] = useState(false);

  // Determine role dynamically based on prop, route name, route params, or Redux
  const isCollector =
    role === 'collector' ||
    route?.name === 'collectorProfile' ||
    route?.params?.role === 'collector' ||
    (!role && reduxRole === 'collector');

  const userName = fullNameFromRedux;
  const userPhone = currentUser?.mobileNumber
    ? `${currentUser.countryCode || '+91'} ${currentUser.mobileNumber}`
    : '';
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [currentUser?.avatar]);

  const avatarSource =
    currentUser?.avatar && !avatarLoadError
      ? {
          uri: currentUser.avatar,
          ...(/^https?:/i.test(currentUser.avatar)
            ? { headers: { 'ngrok-skip-browser-warning': 'true' } }
            : {}),
        }
      : IMAGES.placeholderImage;
  const completedCount = currentUser?.stats?.completed ?? 0;
  const totalSpentAmount = currentUser?.stats?.totalSpent ?? 0;
  const activeCount = currentUser?.stats?.active ?? 0;

  const handleOpenLogoutModal = () => {
    setIsLogoutModalVisible(true);
  };

  const handleConfirmLogout = async () => {
    setIsLogoutModalVisible(false);
    await logout(isCollector ? 'collector' : 'user');
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'authStack',
          params: { screen: 'signIn' },
        },
      ],
    });
  };

  const handleDeleteAccount = () => {
    navigation.navigate('deleteAccount', {
      role: isCollector ? 'collector' : 'user',
    });
  };

  // Build role-based menu items list
  const MENU_ITEMS: MenuItem[] = [
    // Saved Addresses is only shown for User
    ...(!isCollector
      ? [
          {
            id: 'saved_addresses',
            label: 'Saved Addresses',
            icon: ICONS.profilehome,
            onPress: () => navigation.navigate('savedAddresses'),
          },
        ]
      : []),
    {
      id: 'notifications',
      label: 'Notifications',
      icon: ICONS.notificationIcon,
      onPress: () =>
        navigation.navigate('notifications', {
          role: isCollector ? 'collector' : 'user',
        }),
    },
    // Report Status is only shown for User (problems they reported on a pickup)
    ...(!isCollector
      ? [
          {
            id: 'report_status',
            label: 'Report Status',
            icon: ICONS.reportStatus,
            onPress: () => navigation.navigate('reportStatus'),
          },
        ]
      : []),
    {
      id: 'help_support',
      label: 'Help & Support',
      icon: ICONS.helpsupport,
      onPress: () =>
        navigation.navigate('helpSupport', {
          role: isCollector ? 'collector' : 'user',
        }),
    },
    {
      id: 'terms_privacy',
      label: 'Terms & Privacy',
      icon: ICONS.termsIcon,
      onPress: () =>
        navigation.navigate('termsPrivacy', {
          role: isCollector ? 'collector' : 'user',
        }),
    },
    {
      id: 'delete_account',
      label: 'Delete account',
      icon: ICONS.deleteIcon,
      onPress: handleDeleteAccount,
    },
    {
      id: 'logout',
      label: 'Log Out',
      icon: ICONS.logoutIcon,
      onPress: handleOpenLogoutModal,
    },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, verticalScale(16)) + verticalScale(90),
          },
        ]}
      >
        {/* Header Title & Subtitle */}
        <View style={styles.header}>
          <CustomText
            fontFamily="plusBold"
            fontSize={22}
            color={COLORS.darkblue}
          >
            Profile
          </CustomText>
          <CustomText
            fontFamily="plusRegular"
            fontSize={14}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            Your account and settings
          </CustomText>
        </View>

        {/* User Card */}
        <View style={styles.card}>
          <View style={styles.userTopRow}>
            {/* Avatar */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsPhotoViewerVisible(true)}
            >
              <FastImage
                source={avatarSource}
                style={styles.avatar}
                resizeMode="cover"
                onError={() => setAvatarLoadError(true)}
              />
            </TouchableOpacity>

            {/* Name & Phone */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('editProfile', {
                  role: isCollector ? 'collector' : 'user',
                })
              }
              style={styles.userInfo}
            >
              <CustomText
                fontFamily="plusBold"
                fontSize={16}
                color={COLORS.darkblue}
              >
                {userName}
              </CustomText>
              <CustomText
                fontFamily="plusRegular"
                fontSize={12}
                color={COLORS.secondaryText}
                style={styles.phoneText}
              >
                {userPhone}
              </CustomText>
            </TouchableOpacity>

            {/* Edit Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={10}
              onPress={() =>
                navigation.navigate('editProfile', {
                  role: isCollector ? 'collector' : 'user',
                })
              }
              style={styles.editButton}
            >
              <CustomIcon
                Icon={ICONS.EditIcon}
                width={verticalScale(32)}
                height={verticalScale(32)}
              />
            </TouchableOpacity>
          </View>

          {/* User-Only Address Row */}
          {!isCollector && (
            <>
              <View style={styles.cardDivider} />
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => navigation.navigate('savedAddresses')}
                style={styles.addressRow}
              >
                <View style={styles.addressIcon}>
                  <CustomIcon
                    Icon={ICONS.homeIcon}
                    width={verticalScale(16)}
                    height={verticalScale(16)}
                  />
                </View>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={12}
                  color={COLORS.secondaryText}
                  lineHeight={18}
                  numberOfLines={3}
                  ellipsizeMode="tail"
                  style={styles.addressText}
                >
                  {selectedAddress
                    ? `${selectedAddress.label} — ${selectedAddress.address}`
                    : 'Add your pickup address'}
                </CustomText>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          {/* Completed */}
          <View style={styles.statColumn}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={16}
              color={COLORS.primaryText}
            >
              {completedCount}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={13}
              color={COLORS.secondaryText}
              style={styles.statLabel}
            >
              Completed
            </CustomText>
          </View>

          {/* Vertical Divider 1 */}
          <View style={styles.statDivider} />

          {/* Total Spent */}
          <View style={styles.statColumn}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={16}
              color={COLORS.primaryText}
            >
              {`₹ ${totalSpentAmount.toLocaleString('en-IN')}`}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={13}
              color={COLORS.secondaryText}
              style={styles.statLabel}
            >
              Total Spent
            </CustomText>
          </View>

          {/* Vertical Divider 2 */}
          <View style={styles.statDivider} />

          {/* Active */}
          <View style={styles.statColumn}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={16}
              color={COLORS.primaryText}
            >
              {activeCount}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={13}
              color={COLORS.secondaryText}
              style={styles.statLabel}
            >
              Active
            </CustomText>
          </View>
        </View>

        {/* Section: ACCOUNT */}
        <CustomText
          fontFamily="plusBold"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.accountSectionTitle}
        >
          ACCOUNT
        </CustomText>

        {/* Menu Items Card */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, index) => (
            <React.Fragment key={item.id}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={item.onPress}
                style={styles.menuRow}
              >
                <View style={styles.menuIconContainer}>
                  <CustomIcon
                    Icon={item.icon}
                    width={verticalScale(34)}
                    height={verticalScale(34)}
                  />
                </View>
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={14}
                  color={COLORS.secondaryText}
                  style={styles.menuLabel}
                >
                  {item.label}
                </CustomText>
              </TouchableOpacity>

              {index < MENU_ITEMS.length - 1 && (
                <View style={styles.menuDivider} />
              )}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        visible={isLogoutModalVisible}
        onClose={() => setIsLogoutModalVisible(false)}
        onLogout={handleConfirmLogout}
      />

      {/* Full Screen Photo Viewer Modal */}
      <ImageViewerModal
        visible={isPhotoViewerVisible}
        imageSource={avatarSource}
        title="Profile Photo"
        onClose={() => setIsPhotoViewerVisible(false)}
      />
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
  },
  header: {
    marginBottom: verticalScale(16),
  },
  subtitle: {
    marginTop: verticalScale(4),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    padding: horizontalScale(16),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 10,
  },
  userTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: verticalScale(46),
    height: verticalScale(46),
    borderRadius: verticalScale(23),
    backgroundColor: COLORS.strokeBorder,
  },
  userInfo: {
    flex: 1,
    flexShrink: 1,
    marginLeft: horizontalScale(12),
    marginRight: horizontalScale(8),
  },
  phoneText: {
    marginTop: verticalScale(2),
  },
  editButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: verticalScale(14),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  addressIcon: {
    width: verticalScale(24),
    height: verticalScale(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressText: {
    flex: 1,
    flexShrink: 1,
    marginLeft: horizontalScale(8),
  },
  statsCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: verticalScale(14),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 10,
  },
  statColumn: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    marginTop: verticalScale(2),
  },
  statDivider: {
    width: 1,
    height: verticalScale(26),
    backgroundColor: COLORS.strokeBorder,
  },
  accountSectionTitle: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
    letterSpacing: 1,
  },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 10,
    marginBottom: verticalScale(20),
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(20),
  },
  menuIconContainer: {
    marginRight: horizontalScale(12),
  },
  menuLabel: {
    flex: 1,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: horizontalScale(16),
  },
});

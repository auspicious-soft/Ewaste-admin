import React, { FC } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { SavedAddressesScreenProps } from '../../Typings/route';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';
import type { AddressItem } from '../../Services/Apis/address/types';

import { getErrorMessage } from '../../Utilities/Formatters';

import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

const SavedAddresses: FC<SavedAddressesScreenProps> = ({ navigation }) => {
  const {
    addresses,
    isLoading,
    isError,
    refetch,
    selectAddress,
    deleteAddress: removeAddress,
  } = useAddresses();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSelect = (id: string) => {
    selectAddress(id);
  };

  const handleOpenEdit = (item: AddressItem) => {
    navigation.navigate('editAddress', {
      mode: 'edit',
      address: {
        id: item.id,
        label: item.label,
        houseNo: item.houseNo || '',
        sector: item.sector || '',
        state: item.state || '',
        city: item.city || '',
        pinCode: item.pinCode || '',
        location: item.location || '',
        instructions: item.instructions || '',
        address: item.address,
        latitude: item.latitude,
        longitude: item.longitude,
        isDefault: item.isSelected,
      },
    });
  };

  const handleOpenAdd = () => {
    navigation.navigate('editAddress', {
      mode: 'add',
    });
  };

  const handleDelete = (item: AddressItem) => {
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete "${item.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeAddress(item.id);
              showToast({
                type: 'success',
                title: 'Success',
                message: 'Address deleted successfully!',
              });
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
          Saved Addresses
        </CustomText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {isLoading && addresses.length === 0 ? (
          <ActivityIndicator
            color={COLORS.primaryBlue}
            style={{ marginVertical: verticalScale(24) }}
          />
        ) : null}
        {!isLoading && addresses.length === 0 ? (
          <CustomText
            fontFamily="plusRegular"
            fontSize={14}
            color={COLORS.secondaryText}
            style={styles.stateText}
          >
            {isError
              ? 'Could not load your addresses. Pull down to retry.'
              : 'No saved addresses yet.'}
          </CustomText>
        ) : null}
        {/* Addresses List */}
        {addresses.map(item => {
          const isSelected = !!item.isSelected;
          return (
            <View
              key={item.id}
              style={[
                styles.addressCard,
                isSelected
                  ? styles.addressCardSelected
                  : styles.addressCardUnselected,
              ]}
            >
              {/* Address Top Row: Radio Ring + Title/Subtitle */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleSelect(item.id)}
                style={styles.addressTopRow}
              >
                {/* Radio Ring */}
                <View
                  style={[
                    styles.radioOuter,
                    isSelected
                      ? styles.radioOuterSelected
                      : styles.radioOuterUnselected,
                  ]}
                />

                {/* Text Content */}
                <View style={styles.addressInfo}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={COLORS.primaryText}
                  >
                    {item.label}
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={11}
                    color={COLORS.secondaryText}
                    style={styles.addressText}
                  >
                    {item.address}
                  </CustomText>
                </View>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.cardDivider} />

              {/* Action Buttons Row */}
              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  hitSlop={8}
                  onPress={() => handleOpenEdit(item)}
                >
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={COLORS.primaryBlue}
                  >
                    Edit
                  </CustomText>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  hitSlop={8}
                  onPress={() => handleDelete(item)}
                >
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={COLORS.error}
                  >
                    Delete
                  </CustomText>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* + Add New Address Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenAdd}
          style={styles.addAddressButton}
        >
          <CustomIcon
            Icon={ICONS.bluePlus}
            width={verticalScale(16)}
            height={verticalScale(16)}
          />
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={11}
            color={COLORS.primaryBlue}
          >
            Add New Address
          </CustomText>
        </TouchableOpacity>

        {/* Instructions Note */}
        <CustomText
          fontFamily="plusRegular"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.noteText}
        >
          Pickup instructions are saved with each address when you add it - gate
          code, floor, and so on.
        </CustomText>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SavedAddresses;

const styles = StyleSheet.create({
  stateText: {
    textAlign: 'center',
    marginVertical: verticalScale(24),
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
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(30),
  },
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(12),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(14),
  },
  addressCardSelected: {
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
  },
  addressCardUnselected: {
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  addressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: verticalScale(20),
    height: verticalScale(20),
    borderRadius: verticalScale(10),
    borderWidth: verticalScale(5),
    backgroundColor: COLORS.white,
    marginRight: horizontalScale(12),
  },
  radioOuterSelected: {
    borderColor: COLORS.primaryBlue,
  },
  radioOuterUnselected: {
    borderColor: COLORS.strokeBorder,
  },
  addressInfo: {
    flex: 1,
  },
  addressText: {
    marginTop: verticalScale(2),
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.strokeBorder,
    marginTop: verticalScale(12),
    marginBottom: verticalScale(10),
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(2),
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    borderRadius: verticalScale(20),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(22),
    marginTop: verticalScale(14),
    gap: horizontalScale(6),
    backgroundColor: COLORS.white,
  },
  noteText: {
    marginTop: verticalScale(16),
    lineHeight: verticalScale(18),
    textAlign: 'center',
  },
});

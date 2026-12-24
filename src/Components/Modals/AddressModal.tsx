import React, { FC } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';
import COLORS from '../../Utilities/Colors';
import { useSheetLayout } from '../../Utilities/ModalLayout';
import {
  deviceHeight,
  horizontalScale,
  verticalScale,
} from '../../Utilities/Metrics';

type AddressModalProps = {
  visible: boolean;
  onClose: () => void;
  onAddNewAddress: () => void;
};

const AddressModal: FC<AddressModalProps> = ({
  visible,
  onClose,
  onAddNewAddress,
}) => {
  const insets = useSafeAreaInsets();
  const sheetLayout = useSheetLayout();
  const { addresses, selectedAddress, selectAddress } = useAddresses();

  const handleSelect = (id: string) => {
    selectAddress(id);
    onClose();
  };

  const handleAdd = () => {
    onClose();
    onAddNewAddress();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, sheetLayout.overlay]}>
        {/* Backdrop touchable to close */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        {/* Bottom Sheet Container */}
        <View
          style={[
            styles.sheetContainer,
            sheetLayout.sheet,
            { paddingBottom: Math.max(insets.bottom, verticalScale(20)) },
          ]}
        >
          {/* Sheet Handle */}
          <View style={styles.handle} />

          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <CustomIcon
                Icon={ICONS.location}
                width={verticalScale(18)}
                height={verticalScale(18)}
              />
              <CustomText
                fontFamily="plusBold"
                fontSize={16}
                color={COLORS.primaryText}
                style={styles.headerTitle}
              >
                Select Address
              </CustomText>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={12}
              onPress={onClose}
              style={styles.closeButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.secondaryText}
              >
                ✕
              </CustomText>
            </TouchableOpacity>
          </View>

          {/* Addresses List */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.listContainer}
            contentContainerStyle={styles.listContent}
          >
            {addresses.map(item => {
              const isSelected = selectedAddress?.id === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.75}
                  style={[
                    styles.addressCard,
                    isSelected
                      ? styles.addressCardSelected
                      : styles.addressCardUnselected,
                  ]}
                  onPress={() => handleSelect(item.id)}
                >
                  <View style={styles.addressLeft}>
                    {/* Radio indicator */}
                    <View
                      style={[
                        styles.radioOuter,
                        isSelected
                          ? styles.radioOuterSelected
                          : styles.radioOuterUnselected,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>

                    {/* Address details */}
                    <View style={styles.addressTextContainer}>
                      <View style={styles.labelRow}>
                        <CustomText
                          fontFamily="plusSemiBold"
                          fontSize={13}
                          color={COLORS.primaryText}
                        >
                          {item.label}
                        </CustomText>
                        {isSelected && (
                          <View style={styles.defaultBadge}>
                            <CustomText
                              fontFamily="plusMedium"
                              fontSize={9}
                              color={COLORS.primaryBlue}
                            >
                              Selected
                            </CustomText>
                          </View>
                        )}
                      </View>
                      <CustomText
                        fontFamily="plusRegular"
                        fontSize={11}
                        color={COLORS.secondaryText}
                        numberOfLines={2}
                        style={styles.addressSubtext}
                      >
                        {item.address}
                      </CustomText>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Add New Address Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.addAddressButton}
            onPress={handleAdd}
          >
            <CustomIcon
              Icon={ICONS.bluePlus}
              width={verticalScale(16)}
              height={verticalScale(16)}
            />
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={13}
              color={COLORS.primaryBlue}
            >
              Add New Address
            </CustomText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default AddressModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: horizontalScale(24),
    borderTopRightRadius: horizontalScale(24),
    paddingHorizontal: horizontalScale(20),
    maxHeight: '80%',
  },
  handle: {
    width: horizontalScale(40),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: COLORS.fadeWhite,
    alignSelf: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(14),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: verticalScale(14),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.strokeBorder,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  headerTitle: {
    marginLeft: horizontalScale(4),
  },
  closeButton: {
    width: verticalScale(28),
    height: verticalScale(28),
    borderRadius: verticalScale(14),
    backgroundColor: COLORS.fadeWhite,

    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    marginTop: verticalScale(14),
    maxHeight: deviceHeight * 0.45,
  },
  listContent: {
    gap: verticalScale(10),
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: horizontalScale(12),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(14),
    backgroundColor: COLORS.white,
  },
  addressCardSelected: {
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
    backgroundColor: COLORS.fadeWhite,
  },
  addressCardUnselected: {
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  addressLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  radioOuter: {
    width: verticalScale(18),
    height: verticalScale(18),
    borderRadius: verticalScale(9),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(2),
  },
  radioOuterSelected: {
    borderColor: COLORS.primaryBlue,
  },
  radioOuterUnselected: {
    borderColor: COLORS.strokeBorder,
  },
  radioInner: {
    width: verticalScale(9),
    height: verticalScale(9),
    borderRadius: verticalScale(5),
    backgroundColor: COLORS.primaryBlue,
  },
  addressTextContainer: {
    flex: 1,
    marginLeft: horizontalScale(10),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  defaultBadge: {
    backgroundColor: COLORS.fadeWhite,
    borderRadius: horizontalScale(4),
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(1),
  },
  addressSubtext: {
    marginTop: verticalScale(3),
    lineHeight: verticalScale(16),
  },
  editButton: {
    padding: horizontalScale(6),
    marginLeft: horizontalScale(8),
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
    backgroundColor: COLORS.fadeWhite,
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderStyle: 'dashed',
    borderRadius: horizontalScale(12),
    paddingVertical: verticalScale(12),
    marginTop: verticalScale(14),
  },
});

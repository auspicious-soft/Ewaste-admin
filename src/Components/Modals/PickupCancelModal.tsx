import React, { FC } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import COLORS from '../../Utilities/Colors';
import { useModalOverlayInset } from '../../Utilities/ModalLayout';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type PickupCancelModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirmCancel?: () => void;
  onLogout?: () => void;
  collectorName?: string;
  cancelButtonText?: string;
  confirmButtonText?: string;
};

const PickupCancelModal: FC<PickupCancelModalProps> = ({
  visible,
  onClose,
  onConfirmCancel,
  onLogout,
  collectorName,
  cancelButtonText = 'Keep Pickup',
  confirmButtonText = 'Yes, Cancel',
}) => {
  const overlayInset = useModalOverlayInset(horizontalScale(24));
  const handleConfirm = () => {
    if (onConfirmCancel) {
      onConfirmCancel();
    } else if (onLogout) {
      onLogout();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, overlayInset]}>
        {/* Backdrop */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        {/* Modal Card */}
        <View style={styles.cardContainer}>
          {/* Exclamation Warning Badge */}
          <View style={styles.iconWrapper}>
            <CustomIcon
              Icon={ICONS.exclamatory}
              width={verticalScale(70)}
              height={verticalScale(68)}
            />
          </View>

          {/* Title */}
          <CustomText
            fontFamily="plusBold"
            fontSize={18}
            color={COLORS.primaryText}
            style={styles.title}
          >
            Cancel Pickup?
          </CustomText>

          {/* Description */}
          <CustomText
            fontFamily="plusRegular"
            fontSize={13}
            color={COLORS.secondaryText}
            style={styles.description}
          >
            {collectorName
              ? `${collectorName} has been assigned to this pickup and will be notified that you cancelled.`
              : 'Are you sure you want to cancel this pickup?'}
          </CustomText>

          {/* Buttons Row */}
          <View style={styles.buttonRow}>
            {/* Keep Pickup Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={styles.cancelButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.accentRed}
              >
                {cancelButtonText}
              </CustomText>
            </TouchableOpacity>

            {/* Confirm Cancel Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleConfirm}
              style={styles.logoutButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.white}
              >
                {confirmButtonText}
              </CustomText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PickupCancelModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
  },

  cardContainer: {
    maxWidth: 420,
    alignSelf: 'center',
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(20),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(26),
    paddingBottom: verticalScale(22),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 10,
    zIndex: 10,
  },

  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(16),
  },

  title: {
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },

  description: {
    textAlign: 'center',
    lineHeight: verticalScale(18),
    paddingHorizontal: horizontalScale(10),
    marginBottom: verticalScale(24),
  },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: horizontalScale(12),
  },

  cancelButton: {
    flex: 1,
    height: verticalScale(44),
    borderRadius: verticalScale(22),
    borderWidth: 1.2,
    borderColor: COLORS.accentRed,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutButton: {
    flex: 1,
    height: verticalScale(44),
    borderRadius: verticalScale(22),
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
});

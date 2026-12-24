import React, { FC } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';
import COLORS from '../../Utilities/Colors';
import { useSheetLayout } from '../../Utilities/ModalLayout';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type ProfilePictureModalProps = {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const ProfilePictureModal: FC<ProfilePictureModalProps> = ({
  visible,
  onClose,
  onEdit,
  onDelete,
}) => {
  const sheetLayout = useSheetLayout();
  const insets = useSafeAreaInsets();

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
            <CustomText
              fontFamily="plusBold"
              fontSize={16}
              color={COLORS.primaryText}
              style={styles.headerTitle}
            >
              Profile Photo
            </CustomText>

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

          {/* Options List */}
          <View style={styles.optionsContainer}>
            {/* Edit / Change Photo */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onEdit}
              style={styles.optionCard}
            >
              <View style={styles.iconWrapper}>
                <CustomIcon
                  Icon={ICONS.EditIcon}
                  width={verticalScale(34)}
                  height={verticalScale(34)}
                />
              </View>
              <View style={styles.optionTextContainer}>
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={14}
                  color={COLORS.primaryText}
                >
                  Change Photo
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={12}
                  color={COLORS.secondaryText}
                  style={styles.optionSubtitle}
                >
                  Choose a new photo from gallery
                </CustomText>
              </View>
            </TouchableOpacity>

            {/* Delete / Remove Photo */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onDelete}
              style={[styles.optionCard, styles.deleteCard]}
            >
              <View style={styles.iconWrapper}>
                <CustomIcon
                  Icon={ICONS.deleteProfile}
                  width={verticalScale(34)}
                  height={verticalScale(34)}
                />
              </View>
              <View style={styles.optionTextContainer}>
                <CustomText
                  fontFamily="plusSemiBold"
                  fontSize={14}
                  color={COLORS.accentRed}
                >
                  Remove Photo
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={12}
                  color={COLORS.secondaryText}
                  style={styles.optionSubtitle}
                >
                  Delete current profile photo
                </CustomText>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ProfilePictureModal;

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
    paddingTop: verticalScale(8),
  },
  handle: {
    width: horizontalScale(40),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: COLORS.disabledMain,
    alignSelf: 'center',
    marginTop: verticalScale(6),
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
  optionsContainer: {
    marginTop: verticalScale(16),
    gap: verticalScale(12),
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: horizontalScale(12),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(14),
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  deleteCard: {
    borderColor: '#FEE2E2',
    backgroundColor: COLORS.fadeRed,
  },
  iconWrapper: {
    marginRight: horizontalScale(14),
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionSubtitle: {
    marginTop: verticalScale(2),
  },
});

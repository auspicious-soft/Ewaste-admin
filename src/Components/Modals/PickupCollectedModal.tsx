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
import { formatOrderId } from '../../Utilities/Formatters';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

type PickupCollectedModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  onReportProblem?: () => void;
  pickupId?: string;
  collectorName?: string;
  amount?: number | string;
  paymentMode?: string;
};

const PickupCollectedModal: FC<PickupCollectedModalProps> = ({
  visible,
  onClose,
  onConfirm,
  onReportProblem,
  pickupId = '',
  collectorName = 'Your collector',
  amount = 0,
  paymentMode = '',
}) => {
  const overlayInset = useModalOverlayInset(horizontalScale(24));
  const formattedAmount =
    typeof amount === 'number'
      ? `₹ ${amount}`
      : amount.startsWith('₹')
      ? amount
      : `₹ ${amount}`;

  const formattedPickupId = formatOrderId(pickupId);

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
          {/* Green Rosette Collection Checkmark Icon */}
          <View style={styles.iconWrapper}>
            <CustomIcon
              Icon={ICONS.CollectionIcon}
              width={verticalScale(77)}
              height={verticalScale(74)}
            />
          </View>

          {/* Title */}
          <CustomText
            fontFamily="plusBold"
            fontSize={18}
            color={COLORS.primaryText}
            style={styles.title}
          >
            Pickup Collected?
          </CustomText>

          {/* Subtitle */}
          <CustomText
            fontFamily="plusRegular"
            fontSize={13}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            {formattedPickupId
              ? `${collectorName} marked pickup ${formattedPickupId} as collected.`
              : `${collectorName} marked this pickup as collected.`}
          </CustomText>

          {/* Amount Paid Card */}
          <View style={styles.amountCard}>
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.secondaryText}
              style={styles.amountLabel}
            >
              Amount paid to you
            </CustomText>
            <CustomText
              fontFamily="plusBold"
              fontSize={24}
              color={COLORS.primaryText}
              style={styles.amountValue}
            >
              {formattedAmount}
            </CustomText>
            {!!paymentMode && (
              <CustomText
                fontFamily="plusRegular"
                fontSize={11}
                color={COLORS.secondaryText}
                style={styles.paymentMode}
              >
                {paymentMode}
              </CustomText>
            )}
          </View>

          {/* Question & Helper Text */}
          <View style={styles.questionContainer}>
            <CustomText
              fontFamily="plusBold"
              fontSize={14}
              color={COLORS.primaryText}
              style={styles.questionText}
            >
              {`Did you receive ${formattedAmount} for your pickup?`}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={12}
              color={COLORS.secondaryText}
              style={styles.helperText}
            >
              Confirming closes this pickup and adds it to your History.
            </CustomText>
          </View>
          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {/* Confirm Received Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onConfirm || onClose}
              style={styles.confirmButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={13}
                color={COLORS.white}
              >
                {`Yes, I received ${formattedAmount}`}
              </CustomText>
            </TouchableOpacity>

            {/* Report a Problem Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onReportProblem || onClose}
              style={styles.reportButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={13}
                color={COLORS.accentRed}
              >
                Report a problem
              </CustomText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PickupCollectedModal;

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
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(24),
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
    marginBottom: verticalScale(6),
  },

  subtitle: {
    textAlign: 'center',
    marginBottom: verticalScale(18),
  },

  amountCard: {
    width: '100%',
    backgroundColor: COLORS.fillLightBackground,
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: verticalScale(14),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
    marginBottom: verticalScale(18),
  },

  amountLabel: {
    textAlign: 'center',
    marginBottom: verticalScale(6),
  },

  amountValue: {
    textAlign: 'center',
    marginBottom: verticalScale(4),
  },

  paymentMode: {
    textAlign: 'center',
  },

  questionContainer: {
    width: '100%',
    alignItems: 'center',
  },

  questionText: {
    textAlign: 'center',
    marginBottom: verticalScale(6),
  },

  helperText: {
    textAlign: 'center',
    lineHeight: verticalScale(18),
    marginBottom: verticalScale(16),
  },

  buttonContainer: {
    width: '100%',
    gap: verticalScale(10),
  },

  confirmButton: {
    width: '100%',
    height: verticalScale(46),
    borderRadius: verticalScale(23),
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  reportButton: {
    width: '100%',
    height: verticalScale(46),
    borderRadius: verticalScale(23),
    borderWidth: 1.2,
    borderColor: COLORS.accentRed,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { FC, useState } from 'react';
import {
  Keyboard,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import FONTS from '../../Assets/Fonts';
import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { KeyboardAvoidingContainer } from '../../Components/KeyBoardScrollView';
import PrimaryButton from '../../Components/PrimaryButton';
import { markCollectedOrderSeen } from '../../Services/Apis/orders/getUserOrdersApi';
import {
  reportProblemApi,
  type ReportIssueType,
} from '../../Services/Apis/orders/reportProblemApi';
import { ReportProblemScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { formatOrderId, getErrorMessage } from '../../Utilities/Formatters';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';

type IssueOption = {
  id: ReportIssueType;
  title: string;
  subtitle: string;
};

const ISSUE_OPTIONS: IssueOption[] = [
  {
    id: 'PAYMENT_NOT_RECEIVED',
    title: 'Payment not received',
    subtitle: 'Marked collected, but I have not received the payment',
  },
  {
    id: 'WRONG_AMOUNT',
    title: 'Wrong amount or payment mode',
    subtitle: 'The amount or Cash/UPI method shown is incorrect',
  },
  {
    id: 'NOT_COLLECTED',
    title: 'Pickup not collected',
    subtitle: 'The collector has not picked up the items yet',
  },
  {
    id: 'OTHER',
    title: 'Other issue',
    subtitle: 'Collector issue or something else went wrong',
  },
];

const MAX_DESCRIPTION_LENGTH = 300;

const ReportProblem: FC<ReportProblemScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const {
    orderId = '',
    pickupId = '',
    collectorName = 'Your collector',
    amount = 0,
    paymentMode = '',
  } = route.params ?? {};

  const [selectedIssue, setSelectedIssue] = useState<ReportIssueType | null>(
    null,
  );
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formattedPickupId = formatOrderId(pickupId);
  const formattedAmount = `₹ ${Number(amount || 0).toLocaleString('en-IN')}`;

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (isSubmitting) {
      return;
    }

    if (!selectedIssue) {
      showToast({
        type: 'error',
        title: 'Select an issue',
        message: 'Please choose what went wrong with this pickup.',
      });
      return;
    }

    const details = description.trim();
    if (selectedIssue === 'OTHER' && !details) {
      showToast({
        type: 'error',
        title: 'Description required',
        message: 'Please briefly describe the problem.',
      });
      return;
    }

    if (!orderId) {
      showToast({
        type: 'error',
        title: 'Could not submit report',
        message: 'This pickup could not be found. Please try again.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await reportProblemApi(orderId, {
        issueType: selectedIssue,
        description: details || undefined,
      });
      // The "Pickup Collected?" modal should not come back for a reported pickup
      await markCollectedOrderSeen(orderId).catch(() => {});
      showToast({
        type: 'success',
        title: 'Report submitted',
        message: 'Our support team will review your issue shortly.',
      });
      navigation.goBack();
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Could not submit report',
        message: getErrorMessage(error, 'Please try again in a moment.'),
      });
    } finally {
      setIsSubmitting(false);
    }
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
          fontSize={18}
          color={COLORS.primaryText}
          style={styles.headerTitle}
        >
          Report a Problem
        </CustomText>
      </View>

      <KeyboardAvoidingContainer style={styles.scrollContent}>
        <CustomText
          fontFamily="plusRegular"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.subtitle}
        >
          Let us know what went wrong with this pickup so our team can help.
        </CustomText>

        {/* Pickup Context Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={13}
              color={COLORS.darkblue}
            >
              {formattedPickupId || 'Pickup'}
            </CustomText>
            <CustomText
              fontFamily="plusBold"
              fontSize={14}
              color={COLORS.primaryText}
            >
              {paymentMode
                ? `${formattedAmount} • ${paymentMode}`
                : formattedAmount}
            </CustomText>
          </View>
          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.collectorText}
          >
            {`Collector: ${collectorName}`}
          </CustomText>
        </View>

        {/* Issue Selection */}
        <CustomText
          fontFamily="plusBold"
          fontSize={12}
          color={COLORS.secondaryText}
          style={styles.sectionLabel}
        >
          WHAT WENT WRONG?
        </CustomText>

        <View style={styles.optionsList}>
          {ISSUE_OPTIONS.map(option => {
            const isSelected = selectedIssue === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                activeOpacity={0.8}
                disabled={isSubmitting}
                onPress={() => setSelectedIssue(option.id)}
                style={[
                  styles.optionCard,
                  isSelected
                    ? styles.optionCardSelected
                    : styles.optionCardUnselected,
                ]}
              >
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

                <View style={styles.optionTextWrap}>
                  <CustomText
                    fontFamily="plusSemiBold"
                    fontSize={13}
                    color={COLORS.primaryText}
                  >
                    {option.title}
                  </CustomText>
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={11}
                    color={COLORS.secondaryText}
                    style={styles.optionSubtitle}
                  >
                    {option.subtitle}
                  </CustomText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Description Input */}
        <View style={styles.inputGroup}>
          <View style={styles.inputLabelRow}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={COLORS.primaryText}
            >
              {selectedIssue === 'OTHER'
                ? 'Describe the issue *'
                : 'Additional details (optional)'}
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={11}
              color={COLORS.mutedText}
            >
              {`${description.length}/${MAX_DESCRIPTION_LENGTH}`}
            </CustomText>
          </View>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Share any details that can help our team resolve this..."
            placeholderTextColor={COLORS.mutedText}
            multiline
            maxLength={MAX_DESCRIPTION_LENGTH}
            textAlignVertical="top"
            editable={!isSubmitting}
            style={styles.multilineInput}
          />
        </View>
      </KeyboardAvoidingContainer>

      {/* Bottom Submit Footer */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
        ]}
      >
        <PrimaryButton
          title="Submit Report"
          onPress={handleSubmit}
          disabled={!selectedIssue}
          loading={isSubmitting}
          style={styles.submitButton}
        />
      </View>
    </SafeAreaView>
  );
};

export default ReportProblem;

const styles = StyleSheet.create({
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
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(24),
  },
  subtitle: {
    marginBottom: verticalScale(16),
    lineHeight: verticalScale(18),
  },
  summaryCard: {
    backgroundColor: COLORS.fillLightBackground,
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(20),
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  collectorText: {
    marginTop: verticalScale(6),
  },
  sectionLabel: {
    letterSpacing: 0.8,
    marginBottom: verticalScale(12),
  },
  optionsList: {
    gap: verticalScale(10),
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: horizontalScale(14),
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(14),
    backgroundColor: COLORS.white,
  },
  optionCardSelected: {
    borderWidth: 1.2,
    borderColor: COLORS.primaryBlue,
    backgroundColor: COLORS.softBlueBg,
  },
  optionCardUnselected: {
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
  },
  radioOuter: {
    width: verticalScale(18),
    height: verticalScale(18),
    borderRadius: verticalScale(9),
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(2),
  },
  radioOuterSelected: {
    borderColor: COLORS.primaryBlue,
  },
  radioOuterUnselected: {
    borderColor: COLORS.mutedText,
  },
  radioInner: {
    width: verticalScale(9),
    height: verticalScale(9),
    borderRadius: verticalScale(5),
    backgroundColor: COLORS.primaryBlue,
  },
  optionTextWrap: {
    flex: 1,
    marginLeft: horizontalScale(10),
  },
  optionSubtitle: {
    marginTop: verticalScale(3),
    lineHeight: verticalScale(16),
  },
  inputGroup: {
    marginTop: verticalScale(18),
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(6),
  },
  multilineInput: {
    minHeight: verticalScale(104),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.disabledMain,
    backgroundColor: COLORS.fadeWhite,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(13),
    color: COLORS.primaryText,
  },
  footer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: COLORS.strokeBorder,
    backgroundColor: COLORS.white,
  },
  submitButton: {
    borderRadius: verticalScale(24),
  },
});

import React, { ComponentRef, FC, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ICONS from '../../../Assets/Icons';
import CustomIcon from '../../../Components/CustomIcon';
import { CustomText } from '../../../Components/CustomText';
import { showToast } from '../../../Components/CustomToast';
import { completeCollectorPickup } from '../../../Services/Apis/collector/completePickupApi';
import {
  type PickupRequestItem,
  toPickupRequestItem,
} from '../../../Services/Apis/collector/types';
import { useCollectorPickup } from '../../../Services/Apis/collector/getCollectorPickupApi';
import { getErrorMessage } from '../../../Utilities/Formatters';
import { CollectorMarkCollectedScreenProps } from '../../../Typings/route';
import COLORS from '../../../Utilities/Colors';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../../Utilities/Metrics';
import FONTS from '../../../Assets/Fonts';

const CollectorMarkCollected: FC<CollectorMarkCollectedScreenProps> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const passedRequest: PickupRequestItem | undefined = route.params?.request;
  // Web: after a refresh the URL only carries the id, so load the pickup when its items are missing
  const { data: freshOrder } = useCollectorPickup(
    passedRequest?.items ? undefined : passedRequest?.id,
  );
  const request: PickupRequestItem | undefined = freshOrder
    ? toPickupRequestItem(freshOrder)
    : passedRequest;

  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI'>('UPI');
  const [amountStr, setAmountStr] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const collectedItems = request?.items ?? [];

  const handleConfirmCollection = async () => {
    if (isSubmitting) {
      return;
    }
    if (!request?.id) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'This pickup could not be found.',
      });
      return;
    }
    const numAmount = Number(amountStr);
    if (!amountStr.trim() || !Number.isFinite(numAmount) || numAmount < 0) {
      showToast({
        type: 'error',
        title: 'Enter amount',
        message: 'Please enter the amount paid to the customer.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await completeCollectorPickup(
        request.id,
        numAmount,
        paymentMethod,
      );
      // Replace this screen so "back" does not return to an already-collected pickup
      navigation.replace('collectorJobDetails', {
        jobData: {
          id: order?._id ?? request.id,
          amount: numAmount,
          paymentMode: `Via ${paymentMethod}`,
          itemsCount: request.totalItems,
          status: 'Completed',
          location: request.fullAddress || request.address,
        },
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Could not mark as collected',
        message: getErrorMessage(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={() => navigation.goBack()}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={horizontalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        <CustomText
          fontFamily="plusBold"
          fontSize={18}
          color={COLORS.darkblue}
          style={styles.headerTitle}
        >
          Mark as Collected
        </CustomText>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, verticalScale(16)) + verticalScale(80),
          },
        ]}
      >
        {/* Section 1: ITEMS COLLECTED */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          ITEMS COLLECTED
        </CustomText>

        <View style={styles.itemsList}>
          {collectedItems.map(item => (
            <View key={item.id} style={styles.itemCard}>
              <CustomIcon
                Icon={item.Icon}
                width={horizontalScale(32)}
                height={verticalScale(32)}
              />

              <View style={styles.itemInfo}>
                <CustomText
                  fontFamily="plusBold"
                  fontSize={13}
                  color={COLORS.darkblue}
                >
                  {item.name}
                </CustomText>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={10}
                  color={COLORS.secondaryText}
                  style={styles.itemSubtitle}
                >
                  {item.detail}
                </CustomText>
              </View>
            </View>
          ))}
        </View>

        {/* Section 2: HOW DID YOU PAY? */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          HOW DID YOU PAY?
        </CustomText>

        <View style={styles.paymentMethodRow}>
          {/* Cash Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setPaymentMethod('Cash')}
            style={[
              styles.paymentButton,
              paymentMethod === 'Cash'
                ? styles.paymentButtonActive
                : styles.paymentButtonInactive,
            ]}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={
                paymentMethod === 'Cash' ? COLORS.white : COLORS.primaryBlue
              }
            >
              Cash
            </CustomText>
          </TouchableOpacity>

          {/* UPI Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setPaymentMethod('UPI')}
            style={[
              styles.paymentButton,
              paymentMethod === 'UPI'
                ? styles.paymentButtonActive
                : styles.paymentButtonInactive,
            ]}
          >
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={12}
              color={
                paymentMethod === 'UPI' ? COLORS.white : COLORS.primaryBlue
              }
            >
              UPI
            </CustomText>
          </TouchableOpacity>
        </View>

        {/* Section 3: AMOUNT PAID TO USER? */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.sectionHeader}
        >
          AMOUNT PAID TO USER?
        </CustomText>

        <TouchableOpacity
          activeOpacity={1}
          onPress={() => inputRef.current?.focus()}
          style={styles.amountCard}
        >
          <View style={styles.amountInputRow}>
            <CustomText
              fontFamily="plusBold"
              fontSize={33}
              color={COLORS.primaryText}
            >
              ₹
            </CustomText>
            <TextInput
              ref={inputRef}
              value={amountStr}
              onChangeText={text => setAmountStr(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              placeholderTextColor={COLORS.border}
              keyboardType="number-pad"
              // A web input does not grow with its text, so size it to the digits typed
              style={[
                styles.amountTextInput,
                { width: `${Math.max(amountStr.length, 1) + 1}ch` } as any,
              ]}
              selectionColor={COLORS.primaryBlue}
            />
          </View>
          <CustomText
            fontFamily="plusRegular"
            fontSize={11}
            color={COLORS.secondaryText}
            style={styles.amountSubtitle}
          >
            Enter amount you paid to the user.
          </CustomText>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Fixed Button: Confirm Collection */}
      <View
        style={[
          styles.bottomActionBar,
          {
            paddingBottom: Math.max(insets.bottom, verticalScale(14)),
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleConfirmCollection}
          disabled={isSubmitting}
          style={styles.confirmButton}
        >
          {isSubmitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={14}
              color={COLORS.white}
            >
              Confirm Collection
            </CustomText>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CollectorMarkCollected;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(10),
  },

  headerTitle: {
    textAlign: 'center',
  },
  headerSpacer: {
    width: horizontalScale(36),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(8),
  },
  sectionHeader: {
    letterSpacing: 1,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(6),
  },
  itemsList: {
    gap: verticalScale(10),
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: verticalScale(14),
    borderWidth: 1,
    borderColor: COLORS.stroke,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    shadowColor: COLORS.darkblue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 10,
  },

  itemInfo: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },
  itemSubtitle: {
    marginTop: verticalScale(2),
  },
  paymentMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  paymentButton: {
    flex: 1,
    height: verticalScale(44),
    borderRadius: horizontalScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentButtonActive: {
    backgroundColor: COLORS.primaryBlue,
    borderWidth: 0,
    shadowColor: COLORS.primaryBlue,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  paymentButtonInactive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primaryBlue,
  },
  amountCard: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountTextInput: {
    fontFamily: FONTS.plusBold,
    fontSize: responsiveFontSize(33),
    color: COLORS.darkblue,
    paddingHorizontal: horizontalScale(4),
    minWidth: horizontalScale(80),
    textAlign: 'center',
  },
  amountSubtitle: {
    marginTop: verticalScale(6),
    textAlign: 'center',
  },
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  confirmButton: {
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

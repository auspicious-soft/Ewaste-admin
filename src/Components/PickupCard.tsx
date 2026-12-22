import React, { FC } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ICONS from '../Assets/Icons';
import CustomIcon from './CustomIcon';
import { CustomText } from './CustomText';
import { MainStackParams } from '../Typings/route';
import COLORS from '../Utilities/Colors';
import { horizontalScale, verticalScale } from '../Utilities/Metrics';

export type PickupCardData = {
  id: string;
  itemsCount: number;
  itemsSummary: string;
  date: string;
  amount: number;
  paymentMode: string;
};

type PickupCardProps = {
  item: PickupCardData;
  onPress?: () => void;
  onPressDetails?: () => void;
  showPlus?: boolean;
};

const PickupCard: FC<PickupCardProps> = ({
  item,
  onPress,
  onPressDetails,
  showPlus = true,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParams>>();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigation.navigate('pickupDetails', { pickupData: item });
    }
  };

  const handlePressDetails = () => {
    if (onPressDetails) {
      onPressDetails();
    } else {
      handlePress();
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.card} onPress={handlePress}>
      {/* Top Row: Icon + Title/Subtitle (Left) and Amount + Badge (Right) */}
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <View style={styles.iconBox}>
            <CustomIcon
              Icon={ICONS.blackcheck}
              width={verticalScale(16)}
              height={verticalScale(16)}
            />
          </View>

          <View style={styles.textContainer}>
            <CustomText
              fontFamily="plusBold"
              fontSize={12}
              color={COLORS.darkblue}
              numberOfLines={1}
            >
              {`${item.itemsCount} Items Collected`}
            </CustomText>
            <CustomText
              fontFamily="plusMedium"
              fontSize={11}
              color={COLORS.secondaryText}
              numberOfLines={1}
              style={styles.subtitle}
            >
              {item.itemsSummary}
            </CustomText>
          </View>
        </View>

        <View style={styles.rightInfo}>
          <CustomText
            fontFamily="plusBold"
            fontSize={13}
            color={COLORS.darkblue}
          >
            {showPlus ? `+${item.amount}` : `${item.amount}`}
          </CustomText>
          <View style={styles.badge}>
            <CustomText
              fontFamily="plusMedium"
              fontSize={10}
              color={COLORS.secondaryText}
            >
              {item.paymentMode}
            </CustomText>
          </View>
        </View>
      </View>

      {/* Horizontal Divider Line */}
      <View style={styles.divider} />

      {/* Bottom Row: Date (Left) and View Details (Right) */}
      <View style={styles.bottomRow}>
        <CustomText
          fontFamily="plusRegular"
          fontSize={11}
          color={COLORS.secondaryText}
        >
          {item.date}
        </CustomText>

        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={6}
          onPress={handlePressDetails}
        >
          <CustomText
            fontFamily="plusMedium"
            fontSize={11}
            color={COLORS.secondaryText}
          >
            View Details
          </CustomText>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default PickupCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: '#EDF2F7',
    paddingHorizontal: horizontalScale(14),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(12),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: horizontalScale(8),
  },
  iconBox: {
    width: verticalScale(30),
    height: verticalScale(30),
    borderRadius: horizontalScale(10),
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: horizontalScale(10),
    flex: 1,
  },
  subtitle: {
    marginTop: verticalScale(3),
  },
  rightInfo: {
    alignItems: 'flex-end',
  },
  badge: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(2),
    marginTop: verticalScale(4),
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginTop: verticalScale(14),
    marginBottom: verticalScale(10),
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

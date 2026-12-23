import React, { FC } from 'react';
import {
  Linking,
  StyleSheet,
  TouchableOpacity,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import ICONS from '../Assets/Icons';
import COLORS from '../Utilities/Colors';
import { horizontalScale, verticalScale } from '../Utilities/Metrics';
import CustomIcon from './CustomIcon';
import { CustomText } from './CustomText';

/**
 * Opens `tel:<phone>`. On a phone this is the dialer; on a computer it is
 * whatever app handles calls (Phone Link on Windows, FaceTime on Mac, Skype...).
 */
export const openDialer = (phone: string) =>
  Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`).catch(err => {
    console.warn('Failed to open the dialer:', err);
  });

type Props = {
  phone: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * The number and a round call icon; tapping either opens the dialer. The number
 * stays visible so people can read it or dial it from another phone.
 */
const CallButton: FC<Props> = ({ phone, style }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => openDialer(phone)}
      accessibilityRole="link"
      accessibilityLabel={`Call ${phone}`}
      style={[styles.button, style]}
    >
      <CustomText
        fontFamily="plusSemiBold"
        fontSize={12}
        color={COLORS.primaryBlue}
        style={styles.number}
      >
        {phone}
      </CustomText>
      <CustomIcon
        Icon={ICONS.callIcon}
        width={verticalScale(32)}
        height={verticalScale(32)}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    // The number keeps its full width; the name beside it wraps instead
    flexShrink: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  number: {
    marginRight: horizontalScale(8),
  },
});

export default CallButton;

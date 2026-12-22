import React, { FC } from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import COLORS from '../Utilities/Colors';
import { horizontalScale, verticalScale } from '../Utilities/Metrics';
import { CustomText } from './CustomText';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  textStyle?: StyleProp<TextStyle>;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  textSize?: number;
  isFullWidth?: boolean;
  bgColor?: string;
  loading?: boolean;
  leftIcon?: React.ReactNode;
};

const PrimaryButton: FC<PrimaryButtonProps> = ({
  title,
  onPress,
  textStyle,
  disabled = false,
  textColor = COLORS.white,
  style,
  textSize = 14,
  isFullWidth = true,
  bgColor = COLORS.primaryBlue,
  loading = false,
  leftIcon,
}) => {
  return (
    <TouchableOpacity
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        isFullWidth && styles.button,
        {
          backgroundColor: disabled ? COLORS.lightBlue : bgColor,
        },
        disabled && styles.disabledButton,
        style,
      ]}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.contentRow}>
          {leftIcon}
          <CustomText
            fontSize={textSize}
            color={textColor}
            fontFamily="plusSemiBold"
            style={textStyle}
          >
            {title}
          </CustomText>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: verticalScale(48),
    paddingHorizontal: horizontalScale(20),
    borderRadius: horizontalScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default PrimaryButton;

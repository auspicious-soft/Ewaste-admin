import React, { ComponentRef, FC, useRef, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputKeyPressEvent,
  View,
  ViewStyle,
} from 'react-native';

import FONTS from '../Assets/Fonts';
import COLORS from '../Utilities/Colors';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../Utilities/Metrics';
import { CustomText } from './CustomText';

type OtpInputProps = {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  /** Called when Enter / the keyboard's Done key is pressed in any box. */
  onSubmit?: () => void;
  error?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
};

type TextInputRef = ComponentRef<typeof TextInput>;

const OtpInput: FC<OtpInputProps> = ({
  length = 6,
  value,
  onChange,
  onSubmit,
  error,
  disabled = false,
  style,
  textColor = COLORS.secondaryText,
}) => {
  const inputRefs = useRef<Array<TextInputRef | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const digits = Array.from({ length }, (_, index) => value[index] ?? '');
  const hasError = Boolean(error);

  const focusBox = (index: number) => {
    if (index >= 0 && index < length) {
      inputRefs.current[index]?.focus();
    }
  };

  const handleChangeText = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '');

    if (!cleaned) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      onChange(nextDigits.join(''));
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length);
      onChange(pasted);
      focusBox(Math.min(pasted.length, length - 1));
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned;
    onChange(nextDigits.join(''));

    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyPress = (event: TextInputKeyPressEvent, index: number) => {
    if (event.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      const nextDigits = [...digits];
      nextDigits[index - 1] = '';
      onChange(nextDigits.join(''));
      focusBox(index - 1);
    }
  };

  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.row}>
        {digits.map((digit, index) => {
          const isFocused = focusedIndex === index;
          const borderColor = hasError
            ? COLORS.error
            : isFocused
            ? COLORS.primaryBlue
            : COLORS.border;

          return (
            <TextInput
              key={index}
              ref={ref => {
                inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={text => handleChangeText(text, index)}
              onKeyPress={event => handleKeyPress(event, index)}
              onSubmitEditing={() => onSubmit?.()}
              returnKeyType="done"
              submitBehavior="submit"
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={index === 0 ? length : 1}
              placeholder="0"
              placeholderTextColor={COLORS.mutedText}
              editable={!disabled}
              selectTextOnFocus
              style={[
                styles.box,
                { borderColor, color: textColor },
                disabled && styles.disabledBox,
              ]}
            />
          );
        })}
      </View>

      {hasError && (
        <CustomText
          fontFamily="plusMedium"
          fontSize={12.5}
          color={COLORS.error}
          style={styles.errorText}
        >
          {error}
        </CustomText>
      )}
    </View>
  );
};

export default OtpInput;

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  box: {
    flex: 1,
    height: verticalScale(46),
    borderWidth: 1,
    borderRadius: horizontalScale(10),
    backgroundColor: COLORS.white,
    textAlign: 'center',
    fontFamily: FONTS.plusMedium,
    fontSize: responsiveFontSize(15),
    color: COLORS.secondaryText,
    paddingVertical: 0,
  },
  disabledBox: {
    backgroundColor: COLORS.white,
  },
  errorText: {
    textAlign: 'center',
    marginTop: verticalScale(12),
  },
});

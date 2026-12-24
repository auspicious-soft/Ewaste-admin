import React, { FC, useState } from 'react';
import {
  DimensionValue,
  FlatList,
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { SvgProps } from 'react-native-svg';
import FONTS from '../Assets/Fonts';
import COLORS from '../Utilities/Colors';
import { useModalOverlayInset } from '../Utilities/ModalLayout';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../Utilities/Metrics';
import CustomIcon from './CustomIcon';
import { CustomText } from './CustomText';

type CustomInputProps = TextInputProps & {
  placeholder?: string;
  type?: 'text' | 'password' | 'number' | 'phone' | 'dropdown' | 'textArea';
  onChangeText: (text: string) => void;
  value: string;
  label?: string;
  labelColor?: string;
  required?: boolean;
  error?: string;
  height?: DimensionValue;
  backgroundColor?: string;
  inputStyle?: StyleProp<TextStyle>;
  baseStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  options?: Array<{ label: string; value: string }>;
  width?: DimensionValue;
  disabled?: boolean;
  leftIcon?: FC<SvgProps>;
  leftComponent?: React.ReactNode;
  rightComponent?: React.ReactNode;
  textColor?: string;
};

const CustomInput: FC<CustomInputProps> = ({
  value,
  label,
  labelColor = COLORS.secondaryText,
  required = false,
  error,
  placeholder,
  type = 'text',
  onChangeText,
  options = [],
  baseStyle,
  containerStyle,
  inputStyle,
  backgroundColor,
  height,
  width,
  disabled = false,
  leftIcon,
  leftComponent,
  rightComponent,
  onFocus,
  onBlur,
  keyboardType,
  textColor = COLORS.primaryText,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const overlayInset = useModalOverlayInset();

  const resolvedKeyboardType =
    keyboardType ??
    (type === 'number'
      ? 'numeric'
      : type === 'phone'
      ? 'number-pad'
      : 'default');

  const resolvedBackgroundColor =
    backgroundColor ?? (disabled ? COLORS.fadeWhite : COLORS.white);

  const resolvedBorderColor = error
    ? COLORS.error
    : isFocused
    ? COLORS.primaryBlue
    : COLORS.border;

  const handleDropdownSelect = (selectedValue: string) => {
    onChangeText(selectedValue);
    setShowDropdown(false);
  };

  return (
    <View style={[styles.wrapper, width !== undefined && { width }, baseStyle]}>
      {label && (
        <View style={styles.labelRow}>
          <CustomText fontFamily="plusRegular" color={labelColor} fontSize={12}>
            {label}
          </CustomText>
          {required && (
            <CustomText
              fontFamily="plusMedium"
              color={COLORS.error}
              fontSize={12.5}
            >
              {' *'}
            </CustomText>
          )}
        </View>
      )}

      <Pressable
        onPress={() => {
          if (type === 'dropdown' && !disabled) {
            setShowDropdown(true);
          }
        }}
        style={[
          styles.inputContainer,
          type === 'textArea' && styles.textAreaContainer,
          {
            backgroundColor: resolvedBackgroundColor,
            borderColor: resolvedBorderColor,
          },
          height !== undefined && { height },
          containerStyle,
        ]}
      >
        {leftIcon && <CustomIcon Icon={leftIcon} height={16} width={16} />}
        {leftComponent}

        <TextInput
          {...rest}
          style={[
            styles.input,
            { color: textColor },
            type === 'textArea' && styles.textAreaInput,
            inputStyle,
          ]}
          keyboardType={resolvedKeyboardType}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={COLORS.mutedText}
          secureTextEntry={type === 'password'}
          multiline={type === 'textArea' || rest.multiline}
          onChangeText={onChangeText}
          editable={type !== 'dropdown' && !disabled}
          onFocus={event => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setIsFocused(false);
            onBlur?.(event);
          }}
        />

        {rightComponent}
      </Pressable>

      {!!error && (
        <CustomText
          fontFamily="plusRegular"
          color={COLORS.error}
          fontSize={11.5}
        >
          {error}
        </CustomText>
      )}

      <Modal
        visible={showDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <Pressable
          style={[styles.modalOverlay, overlayInset]}
          onPress={() => setShowDropdown(false)}
        >
          <View style={styles.dropdownContainer}>
            <FlatList
              data={options}
              keyExtractor={item => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => handleDropdownSelect(item.value)}
                >
                  <CustomText
                    fontFamily="plusRegular"
                    fontSize={14}
                    color={COLORS.darkblue}
                  >
                    {item.label}
                  </CustomText>
                </TouchableOpacity>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default CustomInput;

const styles = StyleSheet.create({
  wrapper: {
    gap: verticalScale(6),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainer: {
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: horizontalScale(14),
    borderRadius: horizontalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  textAreaContainer: {
    height: verticalScale(100),
    alignItems: 'flex-start',
    paddingVertical: verticalScale(12),
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
  },
  textAreaInput: {
    textAlignVertical: 'top',
    height: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownContainer: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(8),
    padding: verticalScale(10),
    width: '80%',
    maxHeight: '50%',
  },
  dropdownItem: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
});

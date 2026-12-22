import { Text, type TextProps } from 'react-native';
// import FONTS, {FontFamilyType} from '../Assets/Fonts';
import COLORS from '../Utilities/Colors';
import { responsiveFontSize } from '../Utilities/Metrics';
import FONTS, { FontFamilyType } from '../Assets/Fonts';
export type CustomTextProps = TextProps & {
  color?: string;
  fontFamily?: FontFamilyType;
  fontSize?: number;
  fontWeight?: string;
  lineHeight?: number;
};
export function CustomText({
  style,
  fontFamily = 'spaceRegular',
  fontSize = 16,
  // Weight comes from the font family; the prop is accepted but not passed to <Text>
  fontWeight: _fontWeight = '400',
  color = COLORS.white,
  lineHeight,
  ...rest
}: CustomTextProps) {
  return (
    <Text
      style={[
        // Built from props on every render, so it cannot live in a StyleSheet
        // eslint-disable-next-line react-native/no-inline-styles
        {
          color,
          fontFamily: FONTS[fontFamily],
          fontSize: responsiveFontSize(fontSize),
          opacity: rest.disabled ? 0.7 : 1,
          includeFontPadding: false,
          textAlignVertical: 'center',
          ...(lineHeight ? { lineHeight: responsiveFontSize(lineHeight) } : {}),
        },
        style,
      ]}
      {...rest}
    />
  );
}

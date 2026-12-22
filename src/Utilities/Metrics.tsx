import { Dimensions, PixelRatio, Platform } from 'react-native';

/**
 * Sizes in the app are designed for a 375 x 812 phone and scaled to the screen.
 * On the web the window can be a 1920px desktop, so the scale is computed from the
 * window clamped to phone-like bounds: a phone browser gets the same sizes as the
 * app, a desktop gets the largest phone size (layouts use more columns instead,
 * see Utilities/Responsive.ts).
 */
const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const deviceWidth = clamp(windowWidth, 320, 430);
const deviceHeight = clamp(windowHeight, 640, 900);
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

// Scaling functions
const horizontalScale = (size: number) =>
  (deviceWidth / guidelineBaseWidth) * size;

const verticalScale = (size: number) =>
  (deviceHeight / guidelineBaseHeight) * size;

const responsiveFontSize = (size: number) => {
  const factor = 0.5;
  return size + (horizontalScale(size) - size) * factor;
};

const isAndroid = Platform.OS === 'android';
const isIOS = Platform.OS === 'ios';

const deviceSpecificSize = (
  tabletSize: number,
  mobileSize: number,
  isTablet: boolean,
) => {
  return isTablet ? tabletSize : mobileSize;
};

// Functions to calculate percentage-based dimensions (of the phone-sized frame)
const wp = (widthPercent: string | number) => {
  const elemWidth =
    typeof widthPercent === 'number' ? widthPercent : parseFloat(widthPercent);
  return PixelRatio.roundToNearestPixel((deviceWidth * elemWidth) / 100);
};

const hp = (heightPercent: string | number) => {
  const elemHeight =
    typeof heightPercent === 'number'
      ? heightPercent
      : parseFloat(heightPercent);
  return PixelRatio.roundToNearestPixel((deviceHeight * elemHeight) / 100);
};

export {
  deviceHeight,
  deviceSpecificSize,
  deviceWidth,
  horizontalScale,
  hp,
  responsiveFontSize,
  verticalScale,
  wp,
  isAndroid,
  isIOS,
};

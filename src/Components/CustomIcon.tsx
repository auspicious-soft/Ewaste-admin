import React, { FC } from 'react';
import { SvgProps } from 'react-native-svg';
import { View, Pressable } from 'react-native';

type CustomIconProps = {
  Icon: FC<SvgProps>;
  width?: number;
  height?: number;
  onPress?: () => void;
  disabled?: boolean;
  style?: any;
};

const CustomIcon: FC<CustomIconProps> = ({
  Icon,
  width = 24,
  height = 24,
  onPress,
  disabled,
  style,
}) => {
  // ✅ If icon has press → make it pressable
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={10}
        style={style}
      >
        <Icon width={width} height={height} opacity={disabled ? 0.7 : 1} />
      </Pressable>
    );
  }

  // ✅ Otherwise ignore touches (important for tab bars)
  return (
    <View pointerEvents="none" style={style}>
      <Icon width={width} height={height} opacity={disabled ? 0.7 : 1} />
    </View>
  );
};

export default CustomIcon;

import React from 'react';
import { View, type ViewProps } from 'react-native';

type Point = { x: number; y: number };

type LinearGradientProps = ViewProps & {
  colors: (string | number)[];
  locations?: number[];
  start?: Point;
  end?: Point;
  angle?: number;
  useAngle?: boolean;
};

/** react-native-linear-gradient as a View with a CSS linear-gradient background. */
const LinearGradient: React.FC<LinearGradientProps> = ({
  colors,
  locations,
  start = { x: 0.5, y: 0 },
  end = { x: 0.5, y: 1 },
  angle,
  useAngle,
  style,
  children,
  ...rest
}) => {
  const deg =
    useAngle && typeof angle === 'number'
      ? angle
      : (Math.atan2(end.x - start.x, -(end.y - start.y)) * 180) / Math.PI;
  const stops = colors
    .map((color, i) =>
      locations?.[i] !== undefined ? `${color} ${locations[i] * 100}%` : `${color}`,
    )
    .join(', ');

  return (
    <View
      {...rest}
      style={[style, { backgroundImage: `linear-gradient(${deg}deg, ${stops})` } as any]}
    >
      {children}
    </View>
  );
};

export default LinearGradient;

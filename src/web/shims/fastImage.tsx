import React from 'react';
import { Image, type ImageProps, type ImageStyle, type StyleProp } from 'react-native';

export type { ImageStyle };
export type Source = { uri?: string; headers?: Record<string, string>; priority?: string } | number;

type FastImageProps = Omit<ImageProps, 'source' | 'style'> & {
  source: Source;
  style?: StyleProp<ImageStyle>;
  tintColor?: string;
};

const toImageSource = (source: Source) =>
  typeof source === 'number' || typeof source === 'string'
    ? source
    : { uri: source?.uri ?? '' };

/** @d11/react-native-fast-image on top of the react-native-web Image. */
const FastImage = ({ source, ...rest }: FastImageProps) => (
  <Image {...(rest as ImageProps)} source={toImageSource(source) as any} />
);

FastImage.resizeMode = {
  contain: 'contain',
  cover: 'cover',
  stretch: 'stretch',
  center: 'center',
} as const;

FastImage.priority = { low: 'low', normal: 'normal', high: 'high' } as const;

FastImage.preload = (sources: { uri: string }[]) => {
  sources.forEach(({ uri }) => {
    if (uri) {
      const img = new window.Image();
      img.src = uri;
    }
  });
};

export default FastImage;

import React, { FC, useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import FastImage, { type ImageStyle } from '@d11/react-native-fast-image';

import COLORS from '../Utilities/Colors';
import { resolveImageUrl } from '../Utilities/Formatters';
import { verticalScale } from '../Utilities/Metrics';
import { CustomText } from './CustomText';

type UserAvatarProps = {
  avatar?: string | null;
  initials: string;
  onPress: () => void;
  size?: number;
};

/** Circular header avatar showing the uploaded profile photo, or initials fallback. */
const UserAvatar: FC<UserAvatarProps> = ({
  avatar,
  initials,
  onPress,
  size = verticalScale(38),
}) => {
  const resolvedUri = resolveImageUrl(avatar);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedUri]);

  const showImage = !!resolvedUri && !hasError;
  const imageSource =
    resolvedUri && /^https?:/i.test(resolvedUri)
      ? {
          uri: resolvedUri,
          headers: { 'ngrok-skip-browser-warning': 'true' },
        }
      : { uri: resolvedUri ?? '' };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      {showImage ? (
        <FastImage
          source={imageSource}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
          onError={() => setHasError(true)}
        />
      ) : (
        <CustomText fontFamily="plusBold" fontSize={12} color={COLORS.white}>
          {initials}
        </CustomText>
      )}
    </TouchableOpacity>
  );
};

export default UserAvatar;

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  } as ImageStyle,
});

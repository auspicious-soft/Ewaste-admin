import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomText } from './CustomText';
import COLORS from '../Utilities/Colors';
import { horizontalScale, verticalScale } from '../Utilities/Metrics';

export type ToastType = 'success' | 'error' | 'info' | 'inAppNotification';

export interface ToastOptions {
  type?: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onPress?: () => void;
}

export interface CustomToastProps {
  text1?: string;
  text2?: string;
  type?: ToastType;
  variant?: ToastType;
  props?: { type?: ToastType };
  onPress?: () => void;
}

interface ActiveToast extends ToastOptions {
  id: number;
  type: ToastType;
}

const DEFAULT_DURATION_MS = 3000;
const HIDDEN_TRANSLATE_Y = -160;

type ToastListener = (toast: ActiveToast | null) => void;
const toastListeners = new Set<ToastListener>();
let toastSequence = 0;
let autoHideTimer: ReturnType<typeof setTimeout> | null = null;

const emitToast = (toast: ActiveToast | null) => {
  toastListeners.forEach(listener => listener(toast));
};

export const hideToast = () => {
  if (autoHideTimer) {
    clearTimeout(autoHideTimer);
    autoHideTimer = null;
  }
  emitToast(null);
};

export const showToast = (options: ToastOptions) => {
  if (autoHideTimer) {
    clearTimeout(autoHideTimer);
    autoHideTimer = null;
  }

  const nextToast: ActiveToast = {
    ...options,
    id: ++toastSequence,
    type: options.type ?? 'info',
  };

  emitToast(nextToast);

  const duration = options.duration ?? DEFAULT_DURATION_MS;
  if (duration > 0) {
    autoHideTimer = setTimeout(() => {
      autoHideTimer = null;
      emitToast(null);
    }, duration);
  }
};

const getStylesByType = (type: string) => {
  switch (type) {
    case 'success':
      return {
        container: {
          backgroundColor: '#DDEFE3',
          borderColor: '#6AA56D',
          title: '#1F1F1F',
          text: '#556378',
        },
      };

    case 'error':
      return {
        container: {
          backgroundColor: '#FCE3DE',
          borderColor: '#E98B7B',
          title: '#1F1F1F',
          text: '#556378',
        },
      };

    case 'inAppNotification':
      return {
        container: {
          backgroundColor: '#DCE9F8',
          borderColor: '#4C8DEA',
          title: '#1F1F1F',
          text: '#556378',
        },
      };

    case 'info':
    default:
      return {
        container: {
          backgroundColor: '#FAEDCB',
          borderColor: '#FFC107',
          title: '#1F1F1F',
          text: '#556378',
        },
      };
  }
};

const CustomToast = ({
  text1,
  text2,
  props,
  type,
  variant,
  onPress,
}: CustomToastProps) => {
  const insets = useSafeAreaInsets();
  const toastType = variant || props?.type || type || 'info';
  const { container } = getStylesByType(toastType);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.toastContainer,
        {
          backgroundColor: container.backgroundColor,
          borderColor: container.borderColor,
        },
      ]}
    >
      <View
        style={[
          styles.contentContainer,
          {
            paddingTop:
              insets.top > 0 ? insets.top + verticalScale(8) : verticalScale(30),
          },
        ]}
      >
        <View style={styles.textContainer}>
          {!!text1 && (
            <CustomText
              fontFamily="plusBold"
              style={styles.toastTitle}
              color={container.title}
            >
              {text1}
            </CustomText>
          )}

          {!!text2 && (
            <CustomText
              fontFamily="plusSemiBold"
              style={styles.toastBody}
              color={container.text}
              fontSize={12}
            >
              {text2}
            </CustomText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const ToastHost = () => {
  const [renderedToast, setRenderedToast] = useState<ActiveToast | null>(null);
  const translateY = useRef(new Animated.Value(HIDDEN_TRANSLATE_Y)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const animateIn = useCallback(() => {
    translateY.setValue(HIDDEN_TRANSLATE_Y);
    opacity.setValue(0);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  const animateOut = useCallback(
    (onDone: () => void) => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: HIDDEN_TRANSLATE_Y,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          onDone();
        }
      });
    },
    [opacity, translateY],
  );

  useEffect(() => {
    const listener: ToastListener = next => {
      if (next) {
        setRenderedToast(next);
        animateIn();
      } else {
        animateOut(() => {
          setRenderedToast(null);
        });
      }
    };

    toastListeners.add(listener);
    return () => {
      toastListeners.delete(listener);
    };
  }, [animateIn, animateOut]);

  if (!renderedToast) {
    return null;
  }

  const handlePress = () => {
    const onPress = renderedToast.onPress;
    hideToast();
    onPress?.();
  };

  return (
    <View pointerEvents="box-none" style={styles.hostWrapper}>
      <Animated.View
        pointerEvents="box-none"
        style={{
          opacity,
          transform: [{ translateY }],
        }}
      >
        <CustomToast
          text1={renderedToast.title}
          text2={renderedToast.message}
          type={renderedToast.type}
          onPress={handlePress}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  hostWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  toastContainer: {
    width: '100%',
    borderWidth: 0.5,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
    alignSelf: 'stretch',
    zIndex: 1000,
    overflow: 'hidden',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  contentContainer: {
    gap: horizontalScale(10),
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  toastTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  toastBody: {
    marginTop: 4,
  },
});

export default CustomToast;

declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

declare module 'react-native-toast-message' {
  export interface BaseToastProps {
    text1?: string;
    text2?: string;
    type?: string;
    onPress?: () => void;
  }
}


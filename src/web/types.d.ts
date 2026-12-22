declare module 'react-native-web' {
  export * from 'react-native';
}

declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.ttf' {
  const src: string;
  export default src;
}

declare const __DEV__: boolean;
declare module '*.webp' { const src: string; export default src; }

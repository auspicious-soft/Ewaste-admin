import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

const shim = (file: string) =>
  fileURLToPath(new URL(`./src/web/shims/${file}`, import.meta.url));

/**
 * The website runs the Revolt React Native screens on react-native-web.
 * Native-only packages are swapped for small web implementations in src/web/shims.
 */
export default defineConfig(({ mode }) => ({
  plugins: [
    // `import Icon from './x.svg'` -> React component (same as react-native-svg-transformer)
    svgr({
      include: '**/*.svg',
      svgrOptions: {
        exportType: 'default',
        plugins: ['@svgr/plugin-svgo', '@svgr/plugin-jsx'],
        // Icons exported from Figma reuse ids (paint0_linear...); prefix them per file
        // so two different icons on one page never share a gradient / clip path.
        svgoConfig: {
          plugins: [{ name: 'prefixIds', params: { prefixClassNames: false } }],
        },
      },
    }),
    react(),
  ],
  resolve: {
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.jsx', '.js', '.json'],
    alias: [
      // react-native -> react-native-web (+ a working Alert.alert)
      { find: /^react-native$/, replacement: shim('react-native.ts') },
      { find: /^@env$/, replacement: shim('env.ts') },
      { find: /^@react-native-async-storage\/async-storage$/, replacement: shim('asyncStorage.ts') },
      { find: /^@react-native-community\/netinfo$/, replacement: shim('netinfo.ts') },
      { find: /^@d11\/react-native-fast-image$/, replacement: shim('fastImage.tsx') },
      { find: /^react-native-linear-gradient$/, replacement: shim('linearGradient.tsx') },
      { find: /^react-native-image-picker$/, replacement: shim('imagePicker.ts') },
      { find: /^react-native-svg$/, replacement: shim('svg.ts') },
    ],
  },
  define: {
    __DEV__: JSON.stringify(mode !== 'production'),
    'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development'),
    global: 'globalThis',
  },
  optimizeDeps: {
    esbuildOptions: {
      resolveExtensions: ['.web.js', '.web.ts', '.web.tsx', '.js', '.ts', '.tsx', '.jsx', '.json'],
      loader: { '.js': 'jsx' },
    },
  },
  server: { port: 5173, host: true },
  preview: { port: 4173 },
}));

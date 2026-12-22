/** Only the SvgProps type is used: icons are imported as React components (vite-plugin-svgr). */
import type { SVGProps } from 'react';

export type SvgProps = SVGProps<SVGSVGElement> & { color?: string };

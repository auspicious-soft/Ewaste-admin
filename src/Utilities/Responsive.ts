import { useWindowDimensions } from 'react-native';

/** Window widths where the website switches layout. */
export const BREAKPOINTS = {
  /** Side navigation instead of the bottom bar, content in centred columns. */
  desktop: 1024,
  /** Two-column grids for cards / forms. */
  tablet: 720,
};

/** Max content widths on large screens. */
export const CONTENT_WIDTH = {
  page: 1120,
  narrow: 760,
  form: 560,
};

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= BREAKPOINTS.desktop;
  const isTablet = width >= BREAKPOINTS.tablet;
  return {
    width,
    height,
    isDesktop,
    isTablet,
    isMobile: !isTablet,
    /** Columns for card grids. */
    columns: width >= 1280 ? 3 : isTablet ? 2 : 1,
  };
};

/**
 * Width of one item in a wrapping row of `columns` items separated by `gap` px,
 * whatever the container's width (CSS calc, react-native-web passes it through).
 */
export const gridItemWidth = (columns: number, gap: number) =>
  `calc((100% - ${gap * (columns - 1)}px) / ${columns})` as unknown as number;

/**
 * Where modals sit on the website.
 *
 * On desktops the logged-in areas show a fixed sidebar on the left (web/AppLayout.tsx),
 * but a Modal always covers the whole window. Centred on the window, a dialog looks
 * off-centre next to the sidebar, so modals pad their overlay by the sidebar's width
 * and centre themselves in the main area instead.
 *
 * The sidebar publishes its width here (a tiny store rather than React context, because
 * some modals, such as the Alert host, are mounted outside the layout that draws it).
 */
import { useSyncExternalStore } from 'react';
import { useResponsive } from './Responsive';

let sidebarInset = 0;
const listeners = new Set<() => void>();

/** Called by the sidebar: its width while it is shown, 0 when it goes away. */
export const setSidebarInset = (width: number) => {
  if (width === sidebarInset) {
    return;
  }
  sidebarInset = width;
  listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => sidebarInset;

/** Width of the desktop sidebar currently on screen (0 when there is none). */
export const useSidebarInset = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

/**
 * For centred dialogs: extra left padding on the overlay so the dialog centres in the
 * main area. `basePadding` is the overlay's own horizontal padding, kept on top.
 */
export const useModalOverlayInset = (basePadding = 0) => {
  const inset = useSidebarInset();
  return inset ? { paddingLeft: inset + basePadding } : null;
};

/**
 * For bottom sheets: on phones they stay sheets sliding up from the bottom; on wider
 * screens they open as a dialog centred in the main area (beside the sidebar).
 */
export const useSheetLayout = () => {
  const { isTablet } = useResponsive();
  const inset = useSidebarInset();

  if (!isTablet) {
    return { overlay: null, sheet: null };
  }
  return {
    overlay: {
      justifyContent: 'center' as const,
      paddingVertical: 24,
      paddingRight: 24,
      paddingLeft: inset + 24,
    },
    sheet: {
      borderRadius: 24,
    },
  };
};

import { StyleSheet } from 'react-native';

import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

/**
 * Layout shared by the two map modals: a full-screen map on phones, a large
 * centred card on tablets / desktops. Overlays sit above Leaflet's panes (z 400+).
 */
export const mapModalStyles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E3DF',
    overflow: 'hidden',
  },
  containerDesktop: {
    // flex: 0 would become flex-basis 0% on the web and collapse the card's height
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    width: '100%',
    maxWidth: 960,
    height: '86vh',
    maxHeight: 760,
    borderRadius: 24,
    boxShadow: '0 30px 80px rgba(15, 23, 42, 0.35)',
  } as any,
  desktopOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  map: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  topHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(12),
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.strokeBorder,
    zIndex: 1000,
  },
  backButton: {
    padding: horizontalScale(4),
  },
  headerTitle: {
    textAlign: 'center',
  },
  headerSpacer: {
    width: verticalScale(32),
  },
  zoomControls: {
    position: 'absolute',
    right: horizontalScale(16),
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(10),
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
  } as any,
  zoomButton: {
    width: verticalScale(42),
    height: verticalScale(42),
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: COLORS.strokeBorder,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: horizontalScale(20),
    borderTopRightRadius: horizontalScale(20),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
    zIndex: 1000,
    boxShadow: '0 -3px 12px rgba(0,0,0,0.12)',
  } as any,
});

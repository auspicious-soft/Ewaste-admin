/**
 * Interactive map for the website (react-native-maps has no web version):
 * Leaflet + OpenStreetMap tiles, with the app's location pin as the marker.
 */
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export type Coordinate = { latitude: number; longitude: number };

export type WebMapHandle = {
  /** Moves the map to a point (keeps the zoom unless one is given). */
  centerOn: (coordinate: Coordinate, zoom?: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  /** Re-measures the container (call after it was resized or shown). */
  invalidateSize: () => void;
};

type WebMapProps = {
  center: Coordinate;
  marker?: Coordinate | null;
  zoom?: number;
  draggableMarker?: boolean;
  /** Tap on the map. */
  onPress?: (coordinate: Coordinate) => void;
  onMarkerDragEnd?: (coordinate: Coordinate) => void;
  style?: StyleProp<ViewStyle>;
};

const pinHtml =
  '<div class="revolt-map-pin"><span class="revolt-map-pin__halo"></span>' +
  // Assets/Icons/locationOn.svg
  '<svg width="38" height="38" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 8C8.36667 8 8.68056 7.86945 8.94167 7.60834C9.20278 7.34723 9.33333 7.03334 9.33333 6.66667C9.33333 6.3 9.20278 5.98611 8.94167 5.725C8.68056 5.46389 8.36667 5.33334 8 5.33334C7.63333 5.33334 7.31945 5.46389 7.05833 5.725C6.79722 5.98611 6.66667 6.3 6.66667 6.66667C6.66667 7.03334 6.79722 7.34723 7.05833 7.60834C7.31945 7.86945 7.63333 8 8 8ZM8 14.6667C6.21111 13.1444 4.875 11.7306 3.99167 10.425C3.10833 9.11945 2.66667 7.91111 2.66667 6.8C2.66667 5.13334 3.20278 3.80556 4.275 2.81667C5.34722 1.82778 6.58889 1.33334 8 1.33334C9.41111 1.33334 10.6528 1.82778 11.725 2.81667C12.7972 3.80556 13.3333 5.13334 13.3333 6.8C13.3333 7.91111 12.8917 9.11945 12.0083 10.425C11.125 11.7306 9.78889 13.1444 8 14.6667Z" fill="#2563EB"/></svg>' +
  '</div>';

const pinIcon = L.divIcon({
  html: pinHtml,
  className: 'revolt-map-pin-wrapper',
  iconSize: [50, 50],
  iconAnchor: [25, 44],
});

const toLatLng = (c: Coordinate): L.LatLngExpression => [c.latitude, c.longitude];
const fromLatLng = (latlng: L.LatLng): Coordinate => ({
  latitude: latlng.lat,
  longitude: latlng.lng,
});

const WebMap = forwardRef<WebMapHandle, WebMapProps>(
  (
    {
      center,
      marker,
      zoom = 15,
      draggableMarker = false,
      onPress,
      onMarkerDragEnd,
      style,
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    // Latest callbacks, so Leaflet handlers registered once always call the current ones
    const onPressRef = useRef(onPress);
    const onDragEndRef = useRef(onMarkerDragEnd);
    onPressRef.current = onPress;
    onDragEndRef.current = onMarkerDragEnd;

    useEffect(() => {
      const el = containerRef.current;
      if (!el || mapRef.current) {
        return;
      }
      const map = L.map(el as HTMLElement, {
        center: toLatLng(center),
        zoom,
        zoomControl: false,
        attributionControl: true,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      map.on('click', (event: L.LeafletMouseEvent) => {
        onPressRef.current?.(fromLatLng(event.latlng));
      });
      mapRef.current = map;

      // The modal animates in: measure again once it has its final size
      const timers = [50, 300].map(ms => setTimeout(() => map.invalidateSize(), ms));
      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => map.invalidateSize())
          : null;
      observer?.observe(el as HTMLElement);

      return () => {
        timers.forEach(clearTimeout);
        observer?.disconnect();
        map.remove();
        mapRef.current = null;
        markerRef.current = null;
      };
      // Created once; later prop changes are applied by the effects below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Marker position / draggable
    useEffect(() => {
      const map = mapRef.current;
      if (!map) {
        return;
      }
      if (!marker) {
        markerRef.current?.remove();
        markerRef.current = null;
        return;
      }
      if (!markerRef.current) {
        const m = L.marker(toLatLng(marker), {
          icon: pinIcon,
          draggable: draggableMarker,
          keyboard: false,
        }).addTo(map);
        m.on('dragend', () => onDragEndRef.current?.(fromLatLng(m.getLatLng())));
        markerRef.current = m;
      } else {
        markerRef.current.setLatLng(toLatLng(marker));
        if (draggableMarker) {
          markerRef.current.dragging?.enable();
        } else {
          markerRef.current.dragging?.disable();
        }
      }
    }, [marker?.latitude, marker?.longitude, draggableMarker]); // eslint-disable-line react-hooks/exhaustive-deps

    // Re-center when the requested center changes
    useEffect(() => {
      mapRef.current?.setView(toLatLng(center), mapRef.current.getZoom(), {
        animate: true,
      });
    }, [center.latitude, center.longitude]); // eslint-disable-line react-hooks/exhaustive-deps

    useImperativeHandle(ref, () => ({
      centerOn: (coordinate, nextZoom) =>
        mapRef.current?.setView(
          toLatLng(coordinate),
          nextZoom ?? mapRef.current.getZoom(),
          { animate: true },
        ),
      zoomIn: () => mapRef.current?.zoomIn(),
      zoomOut: () => mapRef.current?.zoomOut(),
      invalidateSize: () => mapRef.current?.invalidateSize(),
    }));

    return (
      <View
        ref={(node: any) => {
          containerRef.current = node as HTMLElement | null;
        }}
        style={style}
      />
    );
  },
);

export default WebMap;

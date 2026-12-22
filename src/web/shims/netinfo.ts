/** Minimal @react-native-community/netinfo on top of navigator.onLine. */
export type NetInfoState = { isConnected: boolean | null; isInternetReachable: boolean | null };
type Listener = (state: NetInfoState) => void;

const current = (): NetInfoState => {
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  return { isConnected: online, isInternetReachable: online };
};

const NetInfo = {
  fetch: async (): Promise<NetInfoState> => current(),
  addEventListener: (listener: Listener) => {
    const handler = () => listener(current());
    window.addEventListener('online', handler);
    window.addEventListener('offline', handler);
    return () => {
      window.removeEventListener('online', handler);
      window.removeEventListener('offline', handler);
    };
  },
};

export default NetInfo;

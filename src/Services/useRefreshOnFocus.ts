import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Re-runs `refetch` whenever the screen regains focus (not on the first mount, where
 * react-query already fetches). Keeps tab screens fresh after actions on other screens.
 *
 * The latest `refetch` is read from a ref, so passing a new function on every render is
 * safe: useFocusEffect only re-runs on a real focus change. (Depending on `refetch`
 * directly re-ran the effect after every refetch while focused - an endless refresh loop.)
 */
export const useRefreshOnFocus = (refetch: () => unknown, enabled = true) => {
  const firstFocus = useRef(true);
  const refetchRef = useRef(refetch);
  useLayoutEffect(() => {
    refetchRef.current = refetch;
  });

  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      if (enabled) {
        refetchRef.current();
      }
    }, [enabled]),
  );
};

/**
 * State for a RefreshControl: the spinner shows only while a refresh the user pulled is
 * running, not during background refetches (focus, cache invalidation), which would
 * otherwise push the whole screen down each time.
 */
export const usePullToRefresh = (refresh: () => Promise<unknown> | unknown) => {
  const [refreshing, setRefreshing] = useState(false);
  const refreshRef = useRef(refresh);
  useLayoutEffect(() => {
    refreshRef.current = refresh;
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshRef.current();
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { refreshing, onRefresh };
};

import { useEffect, useState, useRef } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { visits, sendVisit } from '../data/database';

const POLL_MS = 30000;
const FIRST_RETRY_MS = 3000;
const MAX_RETRY_MS = 60000;

function supportsSync(network) {
  return network.isConnected === true && network.isInternetReachable === true;
}

export function useVisits() {
  const [data, setData] = useState({ rows: [], pending: 0 });
  const [status, setStatus] = useState('Checking');
  const [error, setError] = useState(false);
  const refresh = useRef(() => {});

  useEffect(() => {
    let active = true;
    let online = false;
    let busy = false;
    let refreshRequested = false;
    let disposed = false;
    let retryDelay = FIRST_RETRY_MS;
    let timer;
    const canSync = () => active && online && !disposed;
    async function loadVisits() {
      try {
        const result = await visits.today();
        if (!disposed) {
          setData(result);
          setError(false);
        }
        return result.pending;
      } catch {
        if (!disposed) {
          setError(true);
        }
        return 0;
      }
    }

    async function syncPending(pending) {
      if (!canSync()) {
        if (!disposed) {
          setStatus('Offline');
        }
        return POLL_MS;
      }
      try {
        if (pending) {
          setStatus('Syncing');
          await visits.sync(sendVisit, canSync);
          await loadVisits();
        }
        retryDelay = FIRST_RETRY_MS;
        if (canSync()) {
          setStatus('Online');
        }
        return POLL_MS;
      } catch {
        // Some visits may have succeeded before delivery stopped.
        await loadVisits();
        if (canSync()) {
          setStatus('Retrying');
        }
        const wait = retryDelay;
        retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
        return wait;
      }
    }

    async function update() {
      if (disposed || !active) {
        return;
      }
      // Coalesce saves and network changes during an active refresh.
      if (busy) {
        refreshRequested = true;
        return;
      }
      busy = true;
      clearTimeout(timer);
      const pending = await loadVisits();
      const wait = await syncPending(pending);
      busy = false;
      if (active && !disposed) {
        timer = setTimeout(update, refreshRequested ? 0 : wait);
      }
      refreshRequested = false;
    }

    refresh.current = update;
    const unsubscribe = NetInfo.addEventListener(network => {
      online = supportsSync(network);
      update();
    });
    const appStateSubscription = AppState.addEventListener('change', state => {
      active = state === 'active';
      if (active) {
        NetInfo.refresh().catch(() => {});
        update();
      } else {
        clearTimeout(timer);
      }
    });
    update();
    return () => {
      disposed = true;
      clearTimeout(timer);
      unsubscribe();
      appStateSubscription.remove();
    };
  }, []);
  return {
    ...data,
    status,
    error,
    retry: () => refresh.current(),
    save: async draft => {
      await visits.save(draft);
      refresh.current();
    },
  };
}

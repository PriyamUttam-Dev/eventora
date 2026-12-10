import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getErrorMessage } from '../lib/api';

/**
 * Tiny data-fetching hook: GET `path` and expose { data, loading, error, reload, setData }.
 * Ignores responses that arrive after the component changed path or unmounted.
 */
export function useApi(path, { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled && path));
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!enabled || !path) return;
    const id = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(path);
      if (id === requestId.current) setData(res.data);
    } catch (err) {
      if (id === requestId.current) setError(getErrorMessage(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [path, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, loading, error, reload: load };
}

/** Debounces a fast-changing value (search boxes). */
export function useDebounced(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

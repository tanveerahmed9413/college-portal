import { useCallback, useEffect, useState } from 'react';
import api from '../services/axios';

/**
 * GET helper. `url` null/undefined ho to request skip hoti hai.
 * Returns { data, res, loading, error, reload }.  data = res.data, res = poora response (extra keys ke liye)
 */
export default function useFetch(url, params) {
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState(null);
  const key = JSON.stringify(params || {});

  const load = useCallback(async () => {
    if (!url) {
      setRes(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setRes(await api.get(url, { params: JSON.parse(key) }));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [url, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { data: res?.data ?? null, res, loading, error, reload: load };
}

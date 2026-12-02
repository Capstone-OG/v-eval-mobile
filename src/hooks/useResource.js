import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';

export function useResource(loader, key) {
  const { showToast } = useToast();
  const latest = useRef(loader);
  const active = useRef(null);
  useEffect(() => { latest.current = loader; });
  const sequence = useRef(0);
  const [state, setState] = useState({ key, data: null, loading: true, error: '' });
  const reload = useCallback(async () => {
    const run = ++sequence.current;
    const token = active.current;
    setState((old) => ({ key, data: old.key === key ? old.data : null, loading: true, error: '' }));
    try {
      const data = await latest.current();
      if (token?.live && run === sequence.current) setState({ key, data, loading: false, error: '' });
    } catch (error) {
      if (token?.live && run === sequence.current) {
        const message = error.message || 'Không tải được dữ liệu.';
        setState({ key, data: null, loading: false, error: message });
        showToast(message, 'error');
      }
    }
  }, [key, showToast]);
  useEffect(() => {
    const token = { live: true }; active.current = token;
    Promise.resolve().then(() => { if (token.live) reload(); });
    return () => { token.live = false; };
  }, [key, reload]);
  return state.key === key ? { ...state, reload } : { data: null, loading: true, error: '', reload };
}

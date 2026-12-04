import { useCallback, useEffect, useRef, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * Runs `load(signal)` whenever `key` changes, cancelling the previous request.
 * While reloading the same key the old data stays visible.
 */
export function useAsync(load, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true, key });
  const [version, setVersion] = useState(0);
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ data: prev.key === key ? prev.data : null, error: null, loading: true, key }));
    loadRef.current(controller.signal).then(
      (data) => !controller.signal.aborted && setState({ data, error: null, loading: false, key }),
      (error) => !controller.signal.aborted && setState({ data: null, error, loading: false, key })
    );
    return () => controller.abort();
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const stale = state.key !== key;
  return {
    data: stale ? null : state.data,
    error: stale ? null : state.error,
    loading: stale || state.loading,
    reload,
  };
}

// Sets the document title and meta description for the current page.
export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Dictionary` : 'Dictionary: learn vocabulary every day';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        description || 'Search English words with meanings, examples and Gujarati and Hindi translations.'
      );
    }
  }, [title, description]);
}

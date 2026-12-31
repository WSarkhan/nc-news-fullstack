import { useCallback, useEffect, useState } from "react";

// Loads data and keeps track of loading and errors. Wrap `load` in useCallback:
// it runs again whenever it changes, or when `retry` is called.
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ignore the answer if a newer request has started since.
    let isCurrent = true;
    setState(({ data }) => ({ data, error: null, isLoading: true }));
    load()
      .then((data) => isCurrent && setState({ data, error: null, isLoading: false }))
      .catch((error) => isCurrent && setState({ data: null, error, isLoading: false }));
    return () => {
      isCurrent = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const setData = useCallback(
    (update) => setState((current) => ({ ...current, data: update(current.data) })),
    []
  );

  return { ...state, retry, setData };
}

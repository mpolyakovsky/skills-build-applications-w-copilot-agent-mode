import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type ApiDataState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

export function useApiData<T>(path: string): ApiDataState<T> {
  const [state, setState] = useState<ApiDataState<T>>({ data: null, error: null, loading: true });

  useEffect(() => {
    let active = true;
    setState({ data: null, error: null, loading: true });
    getJson<T>(path)
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            data: null,
            error: error instanceof Error ? error.message : 'Unknown request error',
            loading: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
}

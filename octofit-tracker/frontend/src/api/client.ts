import { useEffect, useState } from 'react';

// Relative /api paths go through the Vite dev proxy, so port 8000 never needs to be public.
export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.json() as Promise<T>;
}

export type ApiState<T> = {
  data?: T;
  loading: boolean;
  error: string | null;
};

export function useApi<T>(path: string): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ loading: true, error: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, error: null });

    getJson<T>(path)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch(() => {
        if (active) setState({ loading: false, error: 'Unable to load data.' });
      });

    return () => {
      active = false;
    };
  }, [path]);

  return state;
}

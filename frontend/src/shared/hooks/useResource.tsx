import { useCallback, useEffect, useState } from 'react';

export type ResourceStatus = 'loading' | 'error' | 'success';

/** API resource state. The initial value is used until the server responds. */
export function useResource<T>(fetcher: () => Promise<T>, empty: T) {
  const [status, setStatus] = useState<ResourceStatus>('loading');
  const [data, setData] = useState<T>(empty);
  const [error, setError] = useState<string>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setError(undefined);
    fetcher()
      .then((d) => { if (alive) { setData(d); setStatus('success'); } })
      .catch((e: Error) => { if (alive) { setError(e.message); setStatus('error'); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { status, data, setData, error, reload };
}

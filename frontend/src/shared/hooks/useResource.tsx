import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

/** Suprascriere de stare pentru demo/QA: permite verificarea stărilor loading / empty / error pe fiecare pagină. */
export type DemoState = 'live' | 'loading' | 'empty' | 'error';
const Ctx = createContext<{ demoState: DemoState; setDemoState: (s: DemoState) => void }>({ demoState: 'live', setDemoState: () => {} });
export function DemoStateProvider({ children }: { children: ReactNode }) {
  const [demoState, setDemoState] = useState<DemoState>('live');
  return <Ctx.Provider value={{ demoState, setDemoState }}>{children}</Ctx.Provider>;
}
export const useDemoState = () => useContext(Ctx);

export type ResourceStatus = 'loading' | 'error' | 'success';

/** Încărcare de date cu stări explicite. `empty` = valoarea folosită când forțăm starea „gol”. */
export function useResource<T>(fetcher: () => Promise<T>, empty: T, simulate: boolean | { liveOnly?: boolean } = true) {
  const demo = useDemoState();
  const demoState = (typeof simulate === 'boolean' ? simulate : !simulate.liveOnly) ? demo.demoState : 'live';
  const [status, setStatus] = useState<ResourceStatus>('loading');
  const [data, setData] = useState<T>(empty);
  const [error, setError] = useState<string>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    if (demoState === 'loading') return;
    if (demoState === 'error') { const t = setTimeout(() => { setError('Serverul nu a răspuns.'); setStatus('error'); }, 300); return () => clearTimeout(t); }
    if (demoState === 'empty') { const t = setTimeout(() => { setData(empty); setStatus('success'); }, 300); return () => clearTimeout(t); }
    fetcher()
      .then((d) => { if (alive) { setData(d); setStatus('success'); } })
      .catch((e: Error) => { if (alive) { setError(e.message); setStatus('error'); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoState, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { status, data, setData, error, reload };
}

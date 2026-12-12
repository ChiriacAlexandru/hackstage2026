import { useEffect, useState } from 'react';
import { loadTexture } from '../experience/textures';
import { CRITICAL_KEYS, DEFERRED_KEYS } from '../config/assets';

/** Loads critical textures (real progress), with a timeout fallback; deferred textures stream in afterwards. */
export function useAssetLoader(enabled: boolean, timeoutMs = 7000) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let done = 0;
    const total = CRITICAL_KEYS.length;
    const bump = () => { done++; if (alive) setProgress(done / total); };
    const finish = (ok: boolean) => { if (alive) { setFailed(!ok); setReady(true); } };
    const timer = window.setTimeout(() => finish(done > total / 2), timeoutMs);
    Promise.all(CRITICAL_KEYS.map((u) => loadTexture(u, bump))).then((all) => {
      window.clearTimeout(timer);
      finish(all.filter(Boolean).length > total / 2);
      // progressive loading of upcoming scenes, one at a time to avoid blocking the main thread
      const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200));
      (async () => { for (const u of DEFERRED_KEYS) { if (!alive) return; await loadTexture(u); await new Promise<void>((r) => idle(() => r())); } })();
    });
    return () => { alive = false; window.clearTimeout(timer); };
  }, [enabled, timeoutMs]);

  return { progress, ready, failed };
}

import { useMemo } from 'react';
import type { Tier } from '../config/quality';

export function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
}

/** Initial tier guess from viewport, cores, memory and connection. The QualityManager refines it from measured FPS. */
export function guessTier(): Tier {
  const w = window.innerWidth;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const slowNet = nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? '');
  if (mem <= 2 || cores <= 2 || slowNet) return 'low';
  if (w < 768 || mem <= 4 || cores <= 4) return 'medium';
  if (w < 1100) return 'medium';
  return 'high';
}

export function useDeviceQuality() {
  return useMemo(() => ({ webgl: detectWebGL(), tier: guessTier() }), []);
}

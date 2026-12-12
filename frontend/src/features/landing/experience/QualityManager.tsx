import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { QUALITY, nextLower } from '../config/quality';
import { exp } from './state';

/** Measures real frame times and steps the quality tier down (DPR, plane count, particles) when below ~40 fps. */
export function QualityManager({ onTier }: { onTier?: (t: string) => void }) {
  const setDpr = useThree((s) => s.setDpr);
  const acc = useRef({ n: 0, sum: 0, skip: 90, drops: 0 });
  useFrame((_, dt) => {
    const a = acc.current;
    if (a.skip > 0) { a.skip--; return; }
    if (document.hidden || dt > 0.25) return;
    a.n++; a.sum += dt;
    if (a.n >= 120) {
      const avg = a.sum / a.n;
      a.n = 0; a.sum = 0;
      if (avg > 0.026 && exp.tier !== 'low' && a.drops < 2) {
        a.drops++;
        exp.tier = nextLower(exp.tier);
        setDpr(Math.min(window.devicePixelRatio, QUALITY[exp.tier].dpr));
        onTier?.(exp.tier);
        a.skip = 60;
      }
    }
  });
  return null;
}

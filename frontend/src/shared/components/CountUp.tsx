import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Counts the first number of a formatted value up on mount (e.g. "1.250 RON", "98%"). Always ends on the exact original text. */
export function CountUp({ value }: { value: ReactNode }) {
  const text = typeof value === 'number' ? String(value) : typeof value === 'string' ? value : null;
  const [shown, setShown] = useState<ReactNode>(value);
  const raf = useRef(0);
  useEffect(() => {
    setShown(value);
    if (text === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const m = /(\d[\d.\s ]*(?:,\d+)?)/.exec(text);
    if (!m) return;
    const raw = m[1];
    const dec = raw.includes(',') ? raw.split(',')[1].length : 0;
    const target = parseFloat(raw.replace(/[.\s ]/g, '').replace(',', '.'));
    if (!Number.isFinite(target) || target === 0) return;
    const grouped = /\d\.\d{3}/.test(raw) || target >= 10000;
    const fmt = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: grouped });
    const start = performance.now(), dur = 1100;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur), e = 1 - (1 - k) ** 3;
      if (k < 1) { setShown(text.replace(raw, fmt.format(target * e))); raf.current = requestAnimationFrame(step); }
      else setShown(value);
    };
    setShown(text.replace(raw, fmt.format(0)));
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [text, value]);
  return <>{shown}</>;
}

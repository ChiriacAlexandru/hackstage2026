import { useEffect, useRef, useState } from 'react';

/** Counter numeric animat la intrarea în viewport (cu fallback instant pe reduced-motion). */
export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 950,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [display, setDisplay] = useState(reduce ? value : 0);
  const startedRef = useRef(reduce);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return;
    }
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / durationMs);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(value * eased);
        if (p < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(node);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [value, durationMs, reduce]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals).replace('.', ',')
      : Math.round(display).toLocaleString('ro-RO');

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

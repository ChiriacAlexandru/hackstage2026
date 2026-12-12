import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/shared/components/cn';

/** Intrare 3D Perspective Unfold la intrarea în viewport (respectă prefers-reduced-motion). */
export function Reveal({
  children,
  delayMs = 0,
  className,
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : true,
  );

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={cn(
        'transition-all duration-700 ease-out will-change-transform',
        shown
          ? 'opacity-100 [transform:perspective(1200px)_rotateX(0deg)_translateY(0)_scale(1)]'
          : 'opacity-0 [transform:perspective(1200px)_rotateX(12deg)_translateY(26px)_scale(0.97)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

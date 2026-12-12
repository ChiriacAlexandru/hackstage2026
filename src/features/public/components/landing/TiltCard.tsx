import { useRef, useState, type ReactNode } from 'react';
import { cn } from '@/shared/components/cn';

/**
 * Card wrapper cu efect interactiv de 3D Tilt, preserve-3d (pentru copii `.z-layer-*`)
 * și spotlight reactiv la cursor (dezactivat pe touch / reduced-motion).
 */
export function TiltCard({
  children,
  className,
  maxTilt = 7,
  glare = true,
  tone = 'light',
  restTilt,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  tone?: 'dark' | 'light';
  restTilt?: { rx: number; ry: number };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const baseRx = restTilt?.rx ?? 0;
  const baseRy = restTilt?.ry ?? 0;

  const [style, setStyle] = useState<{ rx: number; ry: number; scale: number; mx: number; my: number; active: boolean }>({
    rx: baseRx,
    ry: baseRy,
    scale: 1,
    mx: 50,
    my: 50,
    active: false,
  });

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.matchMedia('(pointer: coarse)').matches) return false;
    return true;
  };

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rx = Number(((0.5 - py) * maxTilt * 2).toFixed(2));
    const ry = Number(((px - 0.5) * maxTilt * 2).toFixed(2));
    setStyle({
      rx,
      ry,
      scale: 1.015,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      active: true,
    });
  };

  const onLeave = () => {
    setStyle({
      rx: baseRx,
      ry: baseRy,
      scale: 1,
      mx: 50,
      my: 50,
      active: false,
    });
  };

  const glareAlpha = tone === 'dark' ? '20%' : '16%';

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: `perspective(1100px) rotateX(${style.rx}deg) rotateY(${style.ry}deg) scale3d(${style.scale}, ${style.scale}, ${style.scale})`,
        transformStyle: 'preserve-3d',
        transition: style.active ? 'transform 85ms ease-out' : 'transform 300ms ease-out',
      }}
      className={cn(
        'relative rounded-card transition-shadow duration-300 hover:shadow-xl will-change-transform',
        className,
      )}
    >
      {glare && (
        <div
          aria-hidden="true"
          style={{
            opacity: style.active ? 1 : 0,
            background: `radial-gradient(300px circle at ${style.mx}% ${style.my}%, color-mix(in srgb, var(--primary) ${glareAlpha}, transparent), transparent 72%)`,
            transform: 'translateZ(1px)',
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-card transition-opacity duration-200"
        />
      )}
      {children}
    </div>
  );
}

import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';

interface Props { to: string; variant?: 'solid' | 'ghost' | 'dark'; children: ReactNode; className?: string; }

/** Router link with limited magnetic displacement (fine pointers only) and an animated arrow. */
export function MagneticButton({ to, variant = 'solid', children, className = '' }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const qx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      qx(Math.max(-9, Math.min(9, (e.clientX - (r.left + r.width / 2)) * 0.22)));
      qy(Math.max(-7, Math.min(7, (e.clientY - (r.top + r.height / 2)) * 0.28)));
    };
    const leave = () => { qx(0); qy(0); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); gsap.set(el, { clearProps: 'transform' }); };
  }, []);
  return (
    <Link ref={ref} to={to} className={`lp-btn lp-btn--${variant} ${className}`}>
      <span>{children}</span>
      <ArrowRight className="lp-btn__arrow" aria-hidden strokeWidth={1.75} />
    </Link>
  );
}

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/** Soft follower ring for precise pointers only. The native cursor is never hidden. */
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const qx = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      qx(e.clientX); qy(e.clientY);
      el.style.opacity = '1';
      const t = e.target as HTMLElement | null;
      el.classList.toggle('is-link', !!t?.closest('a,button,[role="button"]'));
      el.classList.toggle('is-text', !!t?.closest('input,textarea,select'));
    };
    const out = () => { el.style.opacity = '0'; };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', out);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', out); };
  }, []);
  return <div ref={ref} className="lp-cursor" aria-hidden="true" />;
}

import gsap from 'gsap';
import Lenis from 'lenis';
import { clamp01, damp, exp } from './state';

type Listener = (p: number, dt: number) => void;
const listeners = new Set<Listener>();
let lenis: Lenis | null = null;
let trackEl: HTMLElement | null = null;

export const subscribe = (fn: Listener) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export function scrollToProgress(p: number) {
  if (!trackEl) return;
  const top = trackEl.getBoundingClientRect().top + window.scrollY;
  const y = top + p * (trackEl.offsetHeight - window.innerHeight);
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y, behavior: exp.reduced ? 'auto' : 'smooth' });
}

export function scrollToElement(el: HTMLElement) {
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: exp.reduced ? 'auto' : 'smooth' });
}

/** The single animation clock: Lenis smooth scroll + normalized progress + pointer smoothing + DOM subscribers. */
export function startClock(track: HTMLElement): () => void {
  trackEl = track;
  if (import.meta.env.DEV) (window as unknown as { __lp: typeof exp }).__lp = exp;
  let top = 0, total = 1;
  const measure = () => {
    top = track.getBoundingClientRect().top + window.scrollY;
    total = Math.max(1, track.offsetHeight - window.innerHeight);
    exp.w = window.innerWidth; exp.h = window.innerHeight;
    exp.aspect = exp.w / exp.h; exp.mobile = exp.w < 768;
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(track); ro.observe(document.body);
  window.addEventListener('resize', measure);

  if (!exp.reduced) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true, syncTouch: false });
  }
  const onMove = (e: PointerEvent) => {
    exp.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    exp.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let last = 0;
  const tick = (time: number) => {
    const dt = Math.min(0.05, time - last || 0.016); last = time;
    lenis?.raf(time * 1000);
    exp.raw = clamp01((window.scrollY - top) / total);
    const prev = exp.progress;
    exp.progress = exp.reduced ? exp.raw : damp(exp.progress, exp.raw, 9, dt);
    if (Math.abs(exp.progress - exp.raw) < 0.0002) exp.progress = exp.raw;
    exp.velocity = damp(exp.velocity, (exp.progress - prev) / Math.max(dt, 0.001), 6, dt);
    listeners.forEach((fn) => fn(exp.progress, dt));
  };
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', measure);
    ro.disconnect();
    lenis?.destroy(); lenis = null; trackEl = null;
    listeners.clear();
  };
}

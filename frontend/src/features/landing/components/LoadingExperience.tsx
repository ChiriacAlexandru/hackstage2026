import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { APP_NAME } from '@/config/app';

interface Props { progress: number; ready: boolean; failed: boolean; returning: boolean; onDone: () => void; }

/** Intro: real critical-asset progress, depth particles, a distant point of light. Skips fast for returning visitors. */
export function LoadingExperience({ progress, ready, failed, returning, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  useEffect(() => { if (bar.current) bar.current.style.transform = `scaleX(${progress})`; }, [progress]);

  useEffect(() => {
    if (!ready || done.current || !root.current) return;
    done.current = true;
    const tl = gsap.timeline({ onComplete: onDone });
    tl.to(root.current.querySelector('.lp-intro__core'), { opacity: 0, y: -20, duration: returning ? 0.2 : 0.5, ease: 'power2.in' })
      .to(root.current, { opacity: 0, duration: returning ? 0.3 : 0.9, ease: 'power2.inOut' }, '<0.1');
    return () => { tl.kill(); };
  }, [ready, returning, onDone]);

  return (
    <div ref={root} className="lp-intro" role="status" aria-live="polite">
      <div className="lp-intro__light" aria-hidden />
      <div className="lp-intro__dust" aria-hidden>{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
      <div className="lp-intro__core">
        <p className="lp-intro__brand">{APP_NAME}</p>
        <p className="lp-intro__text">Intrăm în universul creatorilor.</p>
        <span className="lp-intro__bar" aria-hidden><span ref={bar} /></span>
        <span className="sr-only">{failed ? 'Unele imagini nu s-au putut încărca.' : `Încărcare ${Math.round(progress * 100)}%`}</span>
      </div>
    </div>
  );
}

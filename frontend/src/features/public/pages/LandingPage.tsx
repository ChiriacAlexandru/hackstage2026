import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Logo } from '@/shared/components/Logo';
import { Header, Footer, Rail } from '@/features/landing/Navigation';
import { Gallery, Orbit, Ad, Finale, useMediaReady } from '@/features/landing/Gallery';
import { Story } from '@/features/landing/Story';
import { useExperience } from '@/features/landing/useExperience';
import { useTimeline } from '@/features/landing/timeline';
import '@/features/landing/landing.css';

const Universe = lazy(() =>
  import('@/features/landing/UniverseCanvas').catch(() => ({ default: () => <></> })),
);
const small = '(max-width:760px)';
export default function LandingPage() {
  useDocumentTitle('AI Creator Marketplace');
  const root = useRef<HTMLDivElement>(null);
  const { motion, active, reduced, goTo } = useExperience(root);
  const [mobile, setMobile] = useState(() => matchMedia(small).matches);
  const [fallback, setFallback] = useState(false);
  const loaded = useMediaReady();
  const ready = loaded === 1;
  const [furthest, setFurthest] = useState(0);
  useEffect(() => {
    const media = matchMedia(small);
    const change = () => setMobile(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => setFurthest((last) => Math.max(active, last)), [active]);
  const studio = Math.max(furthest, active) >= 3;
  useTimeline(root, motion, active, mobile, reduced, ready);
  return (
    <div
      className="cu-root"
      lang="en"
      ref={root}
      data-light={active === 6}
      data-reduced={reduced}
      data-fallback={fallback || reduced}
    >
      <div className="cu-stage">
        <div className="cu-sky" aria-hidden="true" />
        <div className="cu-orbits" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="cu-blush" />
        <Gallery mobile={mobile} ready={ready} />
        {ready && <Orbit mobile={mobile} />}
        {studio && <Ad playing={active === 5} reduced={reduced} />}
        {Math.max(active, furthest) >= 5 && <Finale />}
        {ready && !fallback && !reduced && (
          <Suspense fallback={null}>
            <Universe motion={motion} onFailure={() => setFallback(true)} />
          </Suspense>
        )}
        <button
          className="cu-jump sr-only-focusable"
          onClick={() => document.getElementById('cu-main')?.focus({ preventScroll: true })}
        >
          Skip to content
        </button>
        <Header goTo={goTo} />
        <Story active={active} studio={studio} />
        <Rail active={active} goTo={goTo} />
        <div className="cu-last" inert={active !== 6}>
          <Footer />
        </div>
        {!ready && (
          <div className="cu-loading" inert>
            <Logo />
            <progress value={loaded} max={1} />
          </div>
        )}
      </div>
    </div>
  );
}

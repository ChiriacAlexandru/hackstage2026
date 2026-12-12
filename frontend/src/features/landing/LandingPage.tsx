import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { APP_NAME } from '@/config/app';
import './styles/landing.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import { SCROLL_VH } from './config/scenes';
import { exp } from './experience/state';
import { startClock } from './experience/clock';
import { useAssetLoader } from './hooks/useAssetLoader';
import { useDeviceQuality } from './hooks/useDeviceQuality';
import { useReducedMotion } from './hooks/useReducedMotion';
import { AccessibleLanding } from './components/AccessibleLanding';
import { AnchorLabels } from './components/AnchorLabels';
import { CustomCursor } from './components/CustomCursor';
import { LandingFooter } from './components/LandingFooter';
import { LandingNavigation } from './components/LandingNavigation';
import { LoadingExperience } from './components/LoadingExperience';
import { ScrollIndicator } from './components/ScrollIndicator';
import { SceneTypography } from './components/SceneTypography';

const ExperienceCanvas = lazy(() => import('./experience/ExperienceCanvas').then((m) => ({ default: m.ExperienceCanvas })));
const SEEN = 'lp-intro-seen';

export default function LandingPage() {
  useDocumentTitle(`${APP_NAME} — Influență umană, amplificată de AI`);
  const reduced = useReducedMotion();
  const device = useDeviceQuality();
  const [contextLost, setContextLost] = useState(false);
  const cinematic = device.webgl && !reduced && !contextLost;
  const returning = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SEEN) === '1';
  const [introDone, setIntroDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLElement>(null);
  const { progress, ready, failed } = useAssetLoader(cinematic);

  // synchronous: scenes read these before the first frame
  exp.reduced = reduced;
  if (!exp.intro && !cinematic) exp.intro = 1;
  const vh = window.innerWidth < 768 ? SCROLL_VH.mobile : window.innerWidth < 1100 ? SCROLL_VH.tablet : SCROLL_VH.desktop;

  useEffect(() => { exp.tier = device.tier; }, [device.tier]);

  useEffect(() => {
    if (!cinematic || !track.current) return;
    const stop = startClock(track.current);
    return () => { stop(); exp.progress = 0; exp.intro = 0; exp.anchors.clear(); };
  }, [cinematic]);

  const onDone = useCallback(() => {
    setIntroDone(true);
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    if (!cinematic || !ready) return;
    const tw = gsap.to(exp, { intro: 1, duration: returning ? 0.6 : 2.6, ease: 'power3.out', delay: returning ? 0 : 0.35 });
    return () => { tw.kill(); };
  }, [cinematic, ready, returning]);

  // lock scroll during the intro only (never afterwards)
  useEffect(() => {
    if (!cinematic || introDone) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; };
  }, [cinematic, introDone]);

  return (
    <div ref={root} className="lp" data-theme="dark" data-mode={cinematic ? 'cinematic' : 'static'}>
      <LandingNavigation rootRef={root} footerRef={footer} cinematic={cinematic} />
      {cinematic ? (
        <>
          {!introDone && <LoadingExperience progress={progress} ready={ready} failed={failed} returning={returning} onDone={onDone} />}
          <div ref={track} className="lp-track" style={{ height: `${vh}vh` }}>
            <div className="lp-stage">
              <Suspense fallback={null}>
                <ExperienceCanvas onContextLost={() => setContextLost(true)} />
              </Suspense>
              <div className="lp-vignette" aria-hidden />
              <SceneTypography />
              <AnchorLabels />
              <ScrollIndicator />
            </div>
          </div>
          <CustomCursor />
        </>
      ) : (
        <AccessibleLanding />
      )}
      <LandingFooter ref={footer} />
    </div>
  );
}

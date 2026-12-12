import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const starts = [0, 0.15, 0.32, 0.5, 0.65, 0.82, 0.94];
const reducedQuery = '(prefers-reduced-motion: reduce)';
const clamp = gsap.utils.clamp(-1, 1);
export type ExperienceMotion = { p: number; x: number; y: number };

// Keep the pointer inertial but independent of timeline progress. quickTo reuses
// its tween across pointer events and sleeps once the target has been reached.
function bindPointer(root: HTMLElement, motion: ExperienceMotion) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal, passive: true };
  const ease = { duration: 0.32, ease: 'power3.out' };
  const x = gsap.quickTo(motion, 'x', {
    ...ease,
    onUpdate: () => root.style.setProperty('--mx', String(motion.x)),
  });
  const y = gsap.quickTo(motion, 'y', {
    ...ease,
    onUpdate: () => root.style.setProperty('--my', String(motion.y)),
  });

  function center() {
    x(0);
    y(0);
  }
  root.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      x(clamp((2 * event.clientX) / window.innerWidth - 1));
      y(clamp((2 * event.clientY) / window.innerHeight - 1));
    },
    options,
  );
  root.addEventListener('pointerleave', center, options);
  window.addEventListener('blur', center, options);

  const buttons = root.querySelectorAll<HTMLElement>('[data-magnetic]');
  buttons.forEach((button) => {
    const offset = { x: 0, y: 0 };
    const paint = () => {
      button.style.translate = `${offset.x}px ${offset.y}px`;
    };
    const left = gsap.quickTo(offset, 'x', { ...ease, onUpdate: paint });
    const top = gsap.quickTo(offset, 'y', { ...ease, onUpdate: paint });
    function release() {
      left(0);
      top(0);
    }
    button.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        const rect = button.getBoundingClientRect();
        left(5 * clamp((2 * (event.clientX - rect.left + offset.x)) / rect.width - 1));
        top(3 * clamp((2 * (event.clientY - rect.top + offset.y)) / rect.height - 1));
      },
      options,
    );
    button.addEventListener('pointerleave', release, options);
    window.addEventListener('blur', release, options);
  });

  return () => {
    listeners.abort();
    buttons.forEach((button) => button.style.removeProperty('translate'));
    motion.x = motion.y = 0;
    root.style.setProperty('--mx', '0');
    root.style.setProperty('--my', '0');
  };
}

export function useExperience(root: RefObject<HTMLDivElement | null>) {
  const [motion] = useState<ExperienceMotion>(() => ({ p: 0, x: 0, y: 0 }));
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia(reducedQuery).matches);
  const track = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    element.style.setProperty('--mx', '0');
    element.style.setProperty('--my', '0');
    let scene = -1;
    // Let scroll drive the transforms exclusively while the camera is moving.
    // Resume the decorative idle loops at the same phase once input settles.
    const resume = gsap.delayedCall(0.13, () => element.removeAttribute('data-moving')).pause();
    const render = (progress: number) => {
      if (motion.p !== progress) {
        element.toggleAttribute('data-moving', true);
        resume.restart(true);
      }
      motion.p = progress;
      element.style.setProperty('--p', String(progress));
      const next = starts.reduce((index, start, i) => (progress >= start ? i : index), 0);
      if (next !== scene) {
        scene = next;
        setActive(next);
      }
      element.dispatchEvent(new Event('universeframe'));
    };

    // Let the browser own wheel, touch and keyboard scrolling. Seek the same
    // timeline in both directions, including after a viewport resize.
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => render(progress),
      onRefresh: ({ progress }) => render(progress),
    });
    track.current = trigger;
    const ready = requestAnimationFrame(() => render(trigger.progress));
    const preference = matchMedia(reducedQuery);
    const onChange = () => setReduced(preference.matches);
    preference.addEventListener('change', onChange);
    const media = gsap.matchMedia();
    media.add(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      () => bindPointer(element, motion),
    );

    return () => {
      cancelAnimationFrame(ready);
      preference.removeEventListener('change', onChange);
      media.revert();
      resume.kill();
      element.removeAttribute('data-moving');
      trigger.kill();
      track.current = null;
    };
  }, [root, motion]);

  const goTo = useCallback(
    (progress: number) => {
      const trigger = track.current;
      if (!trigger) return;
      window.scrollTo({
        top: trigger.start + gsap.utils.clamp(0, 1, progress) * (trigger.end - trigger.start),
        behavior: reduced ? 'instant' : 'smooth',
      });
    },
    [reduced],
  );

  return { motion, reduced, active, goTo };
}

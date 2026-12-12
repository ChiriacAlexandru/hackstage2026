import { useLayoutEffect, type RefObject } from 'react';
import { foreground, mobileFrames, matches, orbitPoses } from './catalog';
import { stops } from './Navigation';
import type { ExperienceMotion } from './useExperience';

function ease(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
export function useTimeline(
  root: RefObject<HTMLDivElement | null>,
  motion: ExperienceMotion,
  active: number,
  mobile: boolean,
  reduced: boolean,
  ready: boolean,
) {
  useLayoutEffect(() => {
    const el = root.current!;
    const all = (selector: string) => Array.from(el.querySelectorAll<HTMLElement>(selector));
    const stage = all('.cu-stage')[0];
    const frames = all('.cu-frame');
    const talent = all('.cu-talent');
    const captions = all('figcaption');
    const badges = all('.cu-score');
    const scores = all('.cu-score b');
    const sections = all('[data-scene]');
    const checks = all('.cu-consent li');
    const [product] = all('.cu-product');
    const [lines] = all('.cu-lines');
    const [flightLayer] = all('.cu-flight');
    const [ad] = all('.cu-ad');
    const [wall] = all('.cu-wall');
    const [script] = all('.cu-script');
    const [details] = all('.cu-details');
    const poses = mobile ? mobileFrames : foreground;
    const set = (name: string, value: number) => {
      const next = value.toFixed(4);
      if (el.style.getPropertyValue('--' + name) !== next) el.style.setProperty('--' + name, next);
    };
    function paint(node: HTMLElement | undefined, alpha: number, transform = '') {
      if (!node || (!alpha && node.style.visibility === 'hidden')) return;
      node.style.opacity = alpha.toFixed(3);
      node.style.visibility = alpha < 0.002 ? 'hidden' : 'visible';
      if (alpha > 0.001 && transform) node.style.transform = transform;
    }
    function render() {
      const p = reduced ? stops[active] : motion.p;
      const step = (a: number, b: number) => ease(a, b, p);
      const span = (a: number, b: number, c: number, d: number) => step(a, b) * (1 - step(c, d));
      const w = innerWidth,
        h = stage.clientHeight;
      const unit = Math.min(w, h * 1.65) / 100;
      const light = step(0.921, 0.981);
      set('light', light);
      set('line', span(0.325, 0.385, 0.445, 0.495));
      set('sky', 1 - step(0.35, 0.52) + span(0.67, 0.8, 0.91, 0.98));
      set('burst', span(0.598, 0.625, 0.625, 0.655) * (mobile ? 0.61 : 0.82));
      set('deliver', step(0.94, 0.99));
      flightLayer.hidden = p > 0.44;
      if (lines) lines.style.display = p > 0.325 && p < 0.495 ? '' : 'none';
      const bounds = [
        [-1, -0.5, 0.106, 0.129],
        [0.129, 0.153, 0.296, 0.316],
        [0.313, 0.34, 0.452, 0.481],
        [0.481, 0.504, 0.63, 0.651],
        [0.677, 0.698, 0.743, 0.77],
        [0.817, 0.84, 0.91, 0.94],
        [0.948, 0.971, 1.1, 1.2],
      ];
      sections.forEach((s, i) => {
        const [a, b, c, d] = bounds[i];
        const alpha = span(a, b, c, d);
        paint(s, alpha, `translateY(${(1 - step(a, b) - step(c, d)) * 42}px)`);
      });
      // Project successive rings past the camera. The outer images accelerate
      // out of frame while the distant planes spiral into the product orbit.
      frames.forEach((node, i) => {
        if (p > 0.44) return;
        const main = poses[i];
        const angle = i * 2.39996;
        const [, x, y, size, roll, opacity] = main || [
          '',
          50 + Math.cos(angle) * (33 + (i % 4) * 6),
          50 + Math.sin(angle) * (41 + (i % 3) * 6),
          2.1 + (i % 4),
          Math.sin(i) * 13,
          0.1 + (i % 5) * 0.064,
        ];
        const z = main ? size / (mobile ? 24 : 15) : 0.11;
        const flight = p * (main ? (mobile ? 0.08 : 0.6) + Math.pow(z, 1.8) * 4.2 : 2.7);
        const scale = 1 / Math.max(0.15, 1 - flight);
        const orbit = step(0.24, 0.366);
        const theta = angle + 0.8 * orbit;
        const dx = mix((x - 50) * scale + Math.sin(p * 15) * z * 3, Math.cos(theta) * 39, orbit);
        const dy = mix(
          (y - 50) * scale + Math.sin(p * 20) * z * 4,
          Math.sin(theta) * 27 - 12,
          orbit,
        );
        const fade = main ? 1 - step(0.108, 0.151) : 1 - step(0.362, 0.44);
        const alpha = opacity * (i > 7 ? 0.78 : 1) * fade * (main ? 1 : 1 - step(0.1, 0.22) * 0.46);
        if (Math.abs(dx) > 79 || Math.abs(dy) > 89 || !alpha) {
          paint(node, 0);
          return;
        }
        node.style.width = size * unit + 'px';
        const depth = mix(scale, 0.9, orbit);
        paint(
          node,
          alpha,
          `translate3d(${dx}vw,${(dy * h) / 100}px,0) translate(-50%,-50%) perspective(900px) rotateZ(${roll + flight * roll * 0.85}deg) rotateY(${dx * -0.37}deg) scale(${depth})`,
        );
      });
      const join = step(0.26, 0.362),
        zoom = step(0.437, 0.528),
        studio = step(0.647, 0.69),
        merge = step(0.76, 0.815);
      const discover = mobile
        ? [
            [50, 32, 37],
            [16, 34, 25],
            [84, 29, 25],
          ]
        : [
            [69, 50, 21],
            [49, 39, 14],
            [89, 60, 13],
          ];
      const orbit = orbitPoses(mobile);
      talent.forEach((node, i) => {
        const focus = i === 0;
        const [x, y, size] = discover[i],
          [ox, oy, os] = orbit[i];
        const arrival = step(0.116 + i * 0.004, 0.185 + i * 0.009);
        const tx = mix(
          mix(50 + (x - 50) * 0.77, x, arrival),
          ox,
          !mobile && i !== 0 ? step(0.29, 0.362) : join,
        );
        const ty =
          mix(mix(y * 0.88, y, arrival), oy, join) +
          (i === 2 ? Math.sin(join * Math.PI) * (mobile ? -8 : 20) : 0);
        const width = mix(size, os, join) * unit;
        const closeWidth = mobile
          ? Math.min(w * 0.74, h * 0.37 * 0.75)
          : Math.min(h * 0.69 * 0.75, w * 0.44);
        const sw = mobile ? Math.min(w * 0.35, h * 0.185) : Math.min(w * 0.213, h * 0.355);
        const cx = mix(mix(mix(tx, mobile ? 50 : 72, zoom), mobile ? 26 : 16.5, studio), 50, merge);
        const cy = mix(
          mix(mix(ty, mobile ? 30 : 51, zoom), mobile ? 31 : 45, studio),
          mobile ? 33 : 50,
          merge,
        );
        const tw = mix(mix(width, closeWidth, zoom), sw, studio);
        const rot = mix([0, -7, 8][i], [-4, -8, 6][i], join) * (1 - zoom) - studio * 8;
        const alpha =
          step(0.115 + i * 0.001, 0.145 + i * 0.004) *
          (1 - (focus ? merge : step(0.411, 0.476))) *
          (focus || i === 1 ? 1 : 1 - Math.sin(join * Math.PI) * 0.52);
        node.style.width = tw + 'px';
        paint(
          node,
          alpha,
          `translate(${cx}vw,${(cy * h) / 100}px) translate(-50%,-50%) rotate(${rot}deg) scale(${(0.46 + arrival * 0.54) * (1 - 0.45 * merge)})`,
        );
        paint(captions[i], span(0.15, 0.196, 0.263, 0.303));
        paint(badges[i], span(0.338, 0.387, focus ? 0.486 : 0.42, focus ? 0.535 : 0.463));
        const score = Math.round(matches[i].score * step(0.33, 0.4));
        if (scores[i].textContent !== String(score)) scores[i].textContent = String(score);
      });
      const productAlpha = span(0.304, 0.362, 0.443, 0.499) + span(0.659, 0.696, 0.759, 0.815);
      const px = mix(50, mobile ? 76 : 84, studio * (1 - merge));
      const py = mix(mobile ? 41 : 40, mobile ? 31 : 45, studio);
      paint(
        product,
        productAlpha,
        `translate(${px}vw,${(py * h) / 100}px) translate(-50%,-50%) perspective(900px) rotateY(${(1 - productAlpha) * 54 + Math.sin(p * 31) * 11}deg) rotate(${-12 + step(0.32, 0.483) * 30 - studio * 29}deg) scale(${0.55 + productAlpha * 0.45})`,
      );
      checks.forEach((n, i) => {
        const t = step(0.503 + i * 0.029, 0.537 + i * 0.029);
        paint(n, t, `translateX(${(1 - t) * -18}px)`);
      });
      if (script) script.style.clipPath = `inset(0 ${100 - step(0.669, 0.701) * 100}% 0 0)`;
      paint(details, span(0.684, 0.704, 0.75, 0.781), `scale(${1 - merge * 0.6})`);
      const retreat = step(0.904, 0.986);
      const adX = mix(50, mobile ? 50 : 69, step(0.795, 0.831)) * (1 - retreat) + retreat * 43.5;
      const adY = mix(mobile ? 37 : 51, 24, retreat);
      paint(
        ad,
        span(0.77, 0.806, 0.937, 0.974),
        `translate(${adX}vw,${(adY * h) / 100}px) translate(-50%,-50%) scale(${0.36 + 0.64 * merge + step(0.83, 0.912) * 0.14 - retreat * 0.83}) rotate(${-6 * (1 - merge)}deg)`,
      );
      paint(wall, step(0.934, 0.973), `scale(${1 + (1 - retreat) * 2})`);
    }
    render();
    el.addEventListener('universeframe', render);
    return () => el.removeEventListener('universeframe', render);
  }, [root, motion, active, mobile, reduced, ready]);
}

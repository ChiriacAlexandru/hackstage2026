import type { Tier } from '../config/quality';

export interface Anchor { x: number; y: number; o: number; }

/** Shared, mutable experience state. Written by the clock + canvas, read by DOM overlays and scenes. */
export const exp = {
  progress: 0,
  raw: 0,
  velocity: 0,
  pointer: { x: 0, y: 0 },
  tier: 'high' as Tier,
  reduced: false,
  w: 1280, h: 720, aspect: 16 / 9, mobile: false,
  anchors: new Map<string, Anchor>(),
  adPaused: false,
  intro: 0,
  hoverSlot: -1,
  xScale: 1,
  dark: 1, // 1 = dark plum environment, 0 = light environment
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Smoothstepped 0..1 position of p inside [a,b]. */
export const seg = (p: number, r: readonly [number, number] | readonly number[]) => smooth(clamp01((p - r[0]) / (r[1] - r[0])));
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));
/** Trapezoid window: fades in over rin, out over rout. */
export const win = (p: number, rin: readonly number[], rout: readonly number[]) => seg(p, rin) * (1 - seg(p, rout));

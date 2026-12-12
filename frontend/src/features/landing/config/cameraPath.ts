import * as THREE from 'three';

/** Camera keyframes along normalized progress. Positions use a Catmull-Rom curve, so reverse scroll replays exactly. */
interface Key { p: number; pos: [number, number, number]; look: [number, number, number]; }

export const PRODUCT_POS = new THREE.Vector3(0, 0, -34);
export const FOCUS_Z = -26; // winner portrait / studio / ad plane depth
export const GALLERY_CENTER = new THREE.Vector3(0, 0, -15);

const KEYS: Key[] = [
  { p: 0.0, pos: [0, 0, 11], look: [0, 0, -10] },
  { p: 0.1, pos: [0.4, 0.15, 9.5], look: [0, 0, -12] },
  { p: 0.2, pos: [1.6, 0.5, 2], look: [0, 0, -16] },
  { p: 0.3, pos: [-1.2, -0.3, -14], look: [0, 0, -30] },
  { p: 0.38, pos: [0, 0.2, -13], look: [0, 0, -34] },
  { p: 0.46, pos: [0, 0, -15.5], look: [0, 0, -32] },
  { p: 0.52, pos: [0, 0, -17], look: [0, 0, FOCUS_Z] },
  { p: 0.6, pos: [0, 0, -19.4], look: [0, 0, FOCUS_Z] },
  { p: 0.68, pos: [0, 0.4, -13], look: [0, 1.5, FOCUS_Z] },
  { p: 0.8, pos: [0, 0.3, -13], look: [0, 1.0, FOCUS_Z] },
  { p: 0.92, pos: [0, 0, -17.6], look: [0, 0, FOCUS_Z] },
  { p: 1.0, pos: [0, 3.2, -1.5], look: [0, -3.9, FOCUS_Z] },
];

const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, 'centripetal');

/** Maps progress → curve parameter piecewise-linear via key p-values so keyframes land exactly. */
function toU(p: number): number {
  const n = KEYS.length - 1;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  let i = 0;
  while (i < n && KEYS[i + 1].p < p) i++;
  const t = (p - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p);
  const s = t * t * (3 - 2 * t);
  return (i + s) / n;
}

export function sampleCamera(p: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const u = toU(p);
  posCurve.getPoint(u, outPos);
  lookCurve.getPoint(u, outLook);
}

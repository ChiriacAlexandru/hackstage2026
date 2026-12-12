import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { exp, lerp, seg } from './state';
import { product } from './registry';
import { bg } from './environment';
import { FOCUS_Z, PRODUCT_POS } from '../config/cameraPath';
import { P } from '../config/scenes';

const DEEP = new THREE.Color('#100812');
const INTIMATE = new THREE.Color('#0a050c');
const LIGHT = new THREE.Color('#FFF0F6');

/** Owns cross-scene state derived from progress: environment colour, product pose. Runs before the scenes. */
export function ExperienceController() {
  const scene = useThree((s) => s.scene);
  useFrame(() => {
    const p = exp.progress;
    // environment: deep plum → intimate (identity) → deep → warm light (final)
    const intimate = seg(p, [0.5, 0.56]) * (1 - seg(p, [0.65, 0.7]));
    bg.copy(DEEP).lerp(INTIMATE, intimate).lerp(LIGHT, seg(p, P.light));
    exp.dark = 1 - seg(p, P.light);
    scene.background = bg;

    // product pose
    const appear = seg(p, [0.3, 0.36]);
    const dim = 1 - 0.88 * seg(p, [0.525, 0.56]);
    const back = seg(p, [0.655, 0.69]);
    const toSide = seg(p, [0.655, 0.7]);
    product.opacity = appear * lerp(dim, 1, back) * (1 - seg(p, [0.78, 0.82]));
    product.pos.set(
      lerp(PRODUCT_POS.x, 3.5 * Math.max(0.55, exp.xScale), toSide),
      lerp(PRODUCT_POS.y, 0, toSide),
      lerp(PRODUCT_POS.z - (1 - appear) * 6, FOCUS_Z + 0.2, toSide),
    );
    product.scale = lerp(2.1, 1.05, toSide) * (0.85 + 0.15 * appear);
  });
  return null;
}

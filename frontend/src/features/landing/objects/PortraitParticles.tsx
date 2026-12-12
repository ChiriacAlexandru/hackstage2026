import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import vert from '../shaders/portraitParticles.vert?raw';
import frag from '../shaders/portraitParticles.frag?raw';
import { QUALITY } from '../config/quality';
import { P } from '../config/scenes';
import { ASSETS } from '../config/assets';
import { exp, seg } from '../experience/state';
import { getTexture } from '../experience/textures';
import { winner } from '../experience/registry';
import { CARD_H, CARD_W } from './imageMaterial';

const GX = 140, GY = 175;

/** Portrait sampled into particles: starts pixel-exact (identity preserved), scatters softly, then re-forms with depth relief. */
export function PortraitParticles() {
  const scene = useThree((st) => st.scene);
  const pts = useRef<THREE.Points | null>(null);
  const built = useRef(false);
  const mat = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => () => {
    if (pts.current) { scene.remove(pts.current); pts.current.geometry.dispose(); }
    mat.current?.dispose();
    pts.current = null; built.current = false;
  }, [scene]);

  useFrame(({ clock, gl, camera }) => {
    const p = exp.progress;
    const active = p > P.consent[0] && p < 0.7;
    if (!pts.current) {
      const tex = getTexture(ASSETS.nova.neutral);
      if (!tex || !tex.image || built.current) return;
      built.current = true;
      const cv = document.createElement('canvas'); cv.width = GX; cv.height = GY;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(tex.image as CanvasImageSource, 0, 0, GX, GY);
      const data = ctx.getImageData(0, 0, GX, GY).data;
      const n = GX * GY;
      const order = Array.from({ length: n }, (_, i) => i);
      let s = 13; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const position = new Float32Array(n * 3), color = new Float32Array(n * 3), rand = new Float32Array(n * 3), lum = new Float32Array(n);
      const c = new THREE.Color();
      order.forEach((src, k) => {
        const x = src % GX, y = Math.floor(src / GX);
        position.set([(x / (GX - 1) - 0.5) * CARD_W, (0.5 - y / (GY - 1)) * CARD_H, 0], k * 3);
        c.setRGB(data[src * 4] / 255, data[src * 4 + 1] / 255, data[src * 4 + 2] / 255, THREE.SRGBColorSpace);
        color.set([c.r, c.g, c.b], k * 3);
        rand.set([r(), r(), r()], k * 3);
        lum[k] = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(position, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
      g.setAttribute('aRand', new THREE.BufferAttribute(rand, 3));
      g.setAttribute('aLum', new THREE.BufferAttribute(lum, 1));
      const m = new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, toneMapped: false,
        uniforms: { uT: { value: 0 }, uDepth: { value: 0 }, uTime: { value: 0 }, uSize: { value: 8 }, uPointer: { value: new THREE.Vector2() }, uOpacity: { value: 0 } },
      });
      mat.current = m;
      const o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false;
      pts.current = o; scene.add(o);
      return;
    }
    const o = pts.current, m = mat.current!;
    o.visible = active;
    if (!active) return;
    // visible particles keep the plane footprint: drive from the shared winner pose
    o.position.copy(winner.pos); o.scale.setScalar(winner.scale);
    const consent = seg(p, P.consent);
    const go = seg(p, P.particles); // 0..1 across the transformation
    const scatter = Math.sin(go * Math.PI) * 0.6;               // out and back
    const relief = seg(p, [P.particles[0] + 0.02, P.particles[1]]);
    const tier = QUALITY[exp.tier];
    const frac = Math.min(1, tier.particles / (GX * GY));
    (o.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor(GX * GY * frac));
    const h = gl.domElement.height;
    const fov = (camera as THREE.PerspectiveCamera).fov;
    const spacing = (CARD_W / GX) * winner.scale;
    m.uniforms.uSize.value = spacing * 1.45 * (h / (2 * Math.tan((fov * Math.PI) / 360))) / Math.sqrt(frac);
    m.uniforms.uT.value = scatter;
    m.uniforms.uDepth.value = relief * 1.2;
    m.uniforms.uTime.value = clock.elapsedTime;
    m.uniforms.uPointer.value.set(exp.pointer.x, exp.pointer.y);
    // appears only after consent was granted: photo -> particles swap at go≈0
    m.uniforms.uOpacity.value = seg(p, [P.particles[0], P.particles[0] + 0.008]) * (1 - seg(p, [0.655, 0.675])) * (consent >= 0.99 ? 1 : 0);
  });
  return null;
}

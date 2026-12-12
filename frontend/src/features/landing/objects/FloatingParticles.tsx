import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vert from '../shaders/floatingParticles.vert?raw';
import frag from '../shaders/floatingParticles.frag?raw';
import { QUALITY } from '../config/quality';
import { P } from '../config/scenes';
import { exp, seg } from '../experience/state';

const MAX = 900;

/** Depth-distributed dust; also the "controlled convergence" of the studio scene. */
export function FloatingParticles() {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(MAX * 3), seed = new Float32Array(MAX * 4);
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < MAX; i++) {
      pos.set([(r() - 0.5) * 34, (r() - 0.5) * 20, 14 - r() * 78], i * 3);
      seed.set([r(), r(), r(), r()], i * 4);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      uniforms: {
        uTime: { value: 0 }, uSize: { value: 40 }, uConverge: { value: 0 }, uTarget: { value: new THREE.Vector3(0, 0, -26) },
        uOpacity: { value: 1 }, uColor: { value: new THREE.Color('#FFB3D1') },
      },
    });
    return { geometry: g, material: m };
  }, []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame(({ clock, gl }) => {
    const u = material.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uSize.value = 22 * gl.getPixelRatio() * (exp.h / 900) * 1.2;
    u.uConverge.value = seg(exp.progress, P.converge) * (1 - seg(exp.progress, [0.83, 0.87]));
    u.uOpacity.value = (1 - seg(exp.progress, P.light)) * (exp.dark * 0.9 + 0.1);
    geometry.setDrawRange(0, Math.min(MAX, QUALITY[exp.tier].floating));
  });
  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}

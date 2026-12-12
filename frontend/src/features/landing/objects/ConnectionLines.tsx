import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vert from '../shaders/connection.vert?raw';
import frag from '../shaders/connection.frag?raw';
import { exp, seg, win } from '../experience/state';
import { planeSlots, product } from '../experience/registry';

const COUNT = 10;
const SEGMENTS = 56;

/** Curved luminous links product → candidate creators, drawn with a shader (line progress + travelling impulse). */
export function ConnectionLines() {
  const lines = useMemo(() => {
    const aT = new Float32Array(SEGMENTS + 1);
    for (let i = 0; i <= SEGMENTS; i++) aT[i] = i / SEGMENTS;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEGMENTS + 1) * 3), 3));
    geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
    const items = Array.from({ length: COUNT }, (_, i) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
        uniforms: {
          uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() },
          uDraw: { value: 0 }, uTime: { value: 0 }, uOpacity: { value: 0 }, uOffset: { value: i * 0.19 },
          uColor: { value: new THREE.Color(i < 3 ? '#FF428F' : '#F379AA') },
        },
      });
      const line = new THREE.Line(geo, mat);
      line.frustumCulled = false;
      return { line, mat };
    });
    return { geo, items };
  }, []);
  useEffect(() => () => { lines.geo.dispose(); lines.items.forEach((i) => i.mat.dispose()); }, [lines]);

  const tmp = useMemo(() => ({ d: new THREE.Vector3(), n: new THREE.Vector3() }), []);
  useFrame(({ clock }) => {
    const p = exp.progress;
    const draw = seg(p, [0.355, 0.43]);
    lines.items.forEach(({ line, mat }, i) => {
      const slot = planeSlots[i];
      const u = mat.uniforms;
      if (!slot || draw <= 0.001) { line.visible = false; return; }
      const planeO = slot.mesh.material instanceof THREE.ShaderMaterial ? (slot.mesh.material.uniforms.uOpacity.value as number) : 1;
      const keep = i < 3 ? 1 - seg(p, [0.495, 0.525]) : 1;
      const o = planeO * keep * (i < 3 ? 1 : 0.8);
      line.visible = o > 0.01 && slot.mesh.visible;
      u.uA.value.copy(product.pos);
      u.uB.value.copy(slot.mesh.position);
      tmp.d.subVectors(u.uB.value, u.uA.value);
      tmp.n.set(-tmp.d.y, tmp.d.x, 0).normalize().multiplyScalar(tmp.d.length() * 0.28 * (i % 2 ? 1 : -1));
      u.uC.value.copy(u.uA.value).addScaledVector(tmp.d, 0.5).add(tmp.n);
      u.uDraw.value = draw;
      u.uTime.value = clock.elapsedTime;
      u.uOpacity.value = o * win(p, [0.35, 0.39], [0.495, 0.525]) * 1.0;
    });
  });
  return <>{lines.items.map((it, i) => <primitive key={i} object={it.line} />)}</>;
}

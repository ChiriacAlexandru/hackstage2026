import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildCards, CHIP_SLOTS, SCORE_SLOTS } from '../config/cards';
import { QUALITY } from '../config/quality';
import { FOCUS_Z, PRODUCT_POS } from '../config/cameraPath';
import { P } from '../config/scenes';
import { exp, lerp, seg, clamp01 } from '../experience/state';
import { getTexture } from '../experience/textures';
import { planeSlots, winner } from '../experience/registry';
import { cardGeometry, createImageMaterial, setMap } from '../objects/imageMaterial';

const MAX = 48;
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

const tmpV = new THREE.Vector3();
const qHome = new THREE.Quaternion(), qLook = new THREE.Quaternion(), eul = new THREE.Euler();
const dummy = new THREE.Object3D();

function project(v: THREE.Vector3, camera: THREE.Camera, key: string) {
  tmpV.copy(v).project(camera);
  const a = exp.anchors.get(key) ?? { x: 0, y: 0, o: 0 };
  a.x = (tmpV.x * 0.5 + 0.5) * exp.w; a.y = (-tmpV.y * 0.5 + 0.5) * exp.h;
  a.o = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05 ? 1 : 0;
  exp.anchors.set(key, a);
}

export function CreatorUniverse() {
  const gl = useThree((s) => s.gl);
  const cards = useMemo(buildCards, []);
  const slots = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: MAX }, (_, i) => {
      const t = (i + r() * 0.7) / MAX;
      let z = lerp(7, -46, t);
      if (i === 0) z = -19;
      if (i === 1) z = -24; if (i === 2) z = -29;
      const ang = i * 2.399 + r();
      const rad = (i < 3 ? 5.4 : 4.6) + r() * 8.5 + (z > -3 ? 1.4 : 0);
      const home = new THREE.Vector3(Math.cos(ang) * rad * 1.35, Math.sin(ang) * rad * 0.78, z);
      const rot = new THREE.Euler((r() - 0.5) * 0.18, -home.x * 0.025 + (r() - 0.5) * 0.3, (r() - 0.5) * 0.3);
      const scale = 0.85 + r() * 0.55;
      const theta = r() * Math.PI * 2;
      const radius = 4.8 + (i % 5) * 0.75;
      return { home, rot, scale, theta, radius, seed: r(), phase: r() * 10 };
    });
  }, []);
  const mats = useMemo(() => slots.map((s) => createImageMaterial(0.8, s.seed)), [slots]);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); planeSlots.length = 0; }, [mats]);

  // register slots for lines/labels
  useEffect(() => {
    planeSlots.length = 0;
    meshes.current.forEach((m, i) => { if (m) planeSlots[i] = { mesh: m, creator: cards[i % cards.length].creator, home: slots[i].home, seed: slots[i].seed }; });
  });

  const reveal = useRef<number[]>(new Array(MAX).fill(0));

  useFrame(({ clock, camera }, dt) => {
    const p = exp.progress, t = clock.elapsedTime;
    const q = QUALITY[exp.tier];
    const c = seg(p, P.constellation);
    const w = seg(p, P.pickWinner);
    const xs = exp.xScale;
    const ys = exp.w < exp.h ? 0.72 : 1;
    const camZ = camera.position.z;
    for (let i = 0; i < MAX; i++) {
      const mesh = meshes.current[i], mat = mats[i], s = slots[i];
      if (!mesh) continue;
      const card = cards[i % cards.length];
      const isWinner = i === 0, isTop = i < 3;
      const active = i < q.planes || isTop;
      if (!active || (!isWinner && p > 0.655 && !isTop) || (p > 0.66 && !isWinner)) { mesh.visible = false; continue; }
      const tex = getTexture(card.url);
      if (tex) { setMap(mat, tex); reveal.current[i] = Math.min(1, reveal.current[i] + dt / 0.9); }
      const rv = reveal.current[i];
      // --- home drift ---
      const nearness = 1 / (1 + Math.max(0, camZ - s.home.z) / 10);
      const par = (0.3 + 2.2 * nearness) * (1 - c);
      const introT = clamp01(exp.intro * 1.6 - (i / MAX) * 0.6);
      const introE = 1 - (1 - introT) ** 3;
      dummy.position.set(
        s.home.x * xs + Math.cos(t * 0.23 + s.phase) * 0.22 + exp.pointer.x * par,
        s.home.y * ys + Math.sin(t * 0.31 + s.phase) * 0.28 + exp.pointer.y * par * 0.8,
        s.home.z - (1 - introE) * 16,
      );
      // --- orbital constellation around the product ---
      const th = s.theta + t * 0.1 + p * 3.4;
      const orbit = tmpV.set(
        PRODUCT_POS.x + Math.cos(th) * s.radius * 1.15 * Math.max(0.55, xs),
        PRODUCT_POS.y + Math.sin(th) * s.radius * 0.55,
        PRODUCT_POS.z + Math.sin(th) * s.radius * 0.8 + 3,
      );
      if (i === 0 && w > 0) orbit.lerp(tmpV.set(0, 0, FOCUS_Z), w);
      dummy.position.lerp(orbit, c);
      let sc = s.scale * lerp(1, 0.6, c);
      // --- rank fade (slots >= 3 recede) ---
      let op = introE * rv;
      if (!isTop) {
        const start = 0.372 + (i - 3) * 0.0011;
        const f = seg(p, [start, start + 0.045]);
        op *= 1 - f; sc *= 1 - f * 0.4; dummy.position.z -= f * 7;
      }
      if (i === 1 || i === 2) {
        const side = i === 1 ? -1 : 1;
        dummy.position.lerp(tmpV.set(side * 5.2 * xs, -0.6, -30), w);
        sc *= lerp(1, 0.85, w);
        op *= 1 - seg(p, [0.505, 0.54]);
      }
      if (isWinner) {
        const toStudio = seg(p, [0.655, 0.69]);
        sc = lerp(sc, 1.45, w);
        dummy.position.x = lerp(dummy.position.x, -3.5 * Math.max(0.55, xs), toStudio);
        sc = lerp(sc, 1.0, toStudio);
        // twin transformation swaps photo for particles (cross-fade), studio brings the photo back
        const partsIn = seg(p, [P.particles[0], P.particles[0] + 0.008]);
        op *= (1 - partsIn) + seg(p, [0.655, 0.675]) * partsIn;
        op *= winner.opacity;
        winner.pos.copy(dummy.position); winner.scale = sc;
        winner.planeOpacity = op;
      }
      // hover (desktop): gentle enlarge, secondary to scroll
      const hov = exp.hoverSlot === i && p > 0.14 && p < 0.34 ? 1 : 0;
      mat.uniforms.uHover.value = lerp(mat.uniforms.uHover.value, hov, 0.15);
      sc *= 1 + mat.uniforms.uHover.value * 0.14;
      // orientation: home tilt → face the camera as the constellation forms
      qHome.setFromEuler(eul.set(s.rot.x + Math.sin(t * 0.3 + s.phase) * 0.03, s.rot.y, s.rot.z));
      dummy.position.copy(dummy.position);
      mesh.position.copy(dummy.position);
      mesh.lookAt(camera.position); qLook.copy(mesh.quaternion);
      mesh.quaternion.slerpQuaternions(qHome, qLook, Math.min(1, c * 0.9 + (isWinner ? w : 0)));
      mesh.scale.setScalar(sc);
      mesh.visible = op > 0.004;
      mat.uniforms.uOpacity.value = op;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uVel.value = THREE.MathUtils.clamp(exp.velocity * 6, -1.5, 1.5);
      // anchors for HTML labels
      if (SCORE_SLOTS.includes(i)) project(tmpV.set(mesh.position.x, mesh.position.y - 1.55 * sc, mesh.position.z), camera, `score${i}`);
      const ci = CHIP_SLOTS.indexOf(i);
      if (ci >= 0 || exp.hoverSlot === i) project(tmpV.set(mesh.position.x, mesh.position.y - 1.58 * sc, mesh.position.z), camera, ci >= 0 ? `chip${ci}` : 'hover');
    }
    void gl;
  });

  return (
    <group>
      {slots.map((s, i) => (
        <mesh
          key={i}
          ref={(m) => { meshes.current[i] = m; }}
          geometry={cardGeometry}
          material={mats[i]}
          position={s.home}
          frustumCulled
          onPointerOver={(e) => { if (!exp.mobile && exp.progress > 0.14 && exp.progress < 0.34) { e.stopPropagation(); exp.hoverSlot = i; document.body.style.cursor = 'pointer'; } }}
          onPointerOut={() => { if (exp.hoverSlot === i) exp.hoverSlot = -1; document.body.style.cursor = ''; }}
        />
      ))}
    </group>
  );
}

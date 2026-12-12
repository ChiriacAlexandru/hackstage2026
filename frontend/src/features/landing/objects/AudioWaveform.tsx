import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY } from '../config/quality';
import { exp } from '../experience/state';

interface Props { getPose: () => { x: number; y: number; z: number; width: number; amp: number }; maxBars?: number; }

const box = new THREE.BoxGeometry(1, 1, 0.02);
/** Instanced audio waveform: organic multi-sine amplitude, soft pink glow. */
export function AudioWaveform({ getPose, maxBars = 56 }: Props) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FF7DB0', transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = ref.current; if (!mesh) return;
    const pose = getPose();
    mesh.visible = pose.amp > 0.01;
    if (!mesh.visible) return;
    const n = Math.min(maxBars, QUALITY[exp.tier].waveformBars);
    mesh.count = n;
    const t = clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const env = Math.sin(u * Math.PI) ** 0.8;
      const h = (0.08 + env * (0.55 + 0.45 * Math.sin(t * 3.1 + i * 0.7) * Math.sin(t * 1.7 + i * 0.31))) * pose.amp;
      dummy.position.set(pose.x + (u - 0.5) * pose.width, pose.y, pose.z);
      dummy.scale.set(pose.width / n * 0.5, Math.max(0.02, h * 1.6), 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mat.opacity = Math.min(1, pose.amp) * 0.85;
  });
  return <instancedMesh ref={ref} args={[box, mat, maxBars]} frustumCulled={false} />;
}

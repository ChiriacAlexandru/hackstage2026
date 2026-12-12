import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sampleCamera } from '../config/cameraPath';
import { exp, seg } from './state';

const pos = new THREE.Vector3(), look = new THREE.Vector3(), off = new THREE.Vector3();
const smoothPtr = { x: 0, y: 0 };

/** Scroll-driven camera with small inertial pointer movement. Adapts distance/fov to the viewport aspect. */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useFrame((_, dt) => {
    const aspect = exp.w / exp.h;
    exp.xScale = Math.min(1, Math.max(0.34, aspect / 1.6));
    const fov = aspect < 1 ? 52 : aspect < 1.4 ? 44 : 40;
    if (Math.abs(camera.fov - fov) > 0.01 || Math.abs(camera.aspect - aspect) > 0.001) { camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix(); }
    sampleCamera(exp.progress, pos, look);
    // portrait viewports: pull the camera back so subjects fit the narrow width
    const need = aspect < 1 ? 1 + Math.min(1, (1 - aspect) / 0.55) * 0.5 : 1;
    const dist = 1 + (need - 1) * seg(exp.progress, [0.3, 0.4]);
    if (dist > 1) { off.subVectors(pos, look).multiplyScalar(dist); pos.copy(look).add(off); }
    const k = 1 - Math.exp(-4 * dt);
    smoothPtr.x += (exp.pointer.x - smoothPtr.x) * k; smoothPtr.y += (exp.pointer.y - smoothPtr.y) * k;
    const amp = exp.reduced ? 0 : 0.45;
    pos.x += smoothPtr.x * amp; pos.y += smoothPtr.y * amp * 0.6;
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.rotateZ(-smoothPtr.x * 0.012 - THREE.MathUtils.clamp(exp.velocity * 0.02, -0.03, 0.03));
  });
  return null;
}

import * as THREE from 'three';
import type { DemoCreator } from '../config/creators';

export interface PlaneSlot {
  mesh: THREE.Mesh;
  creator?: DemoCreator;
  home: THREE.Vector3;
  seed: number;
}
/** Live plane meshes of the creator universe, read by connection lines and anchors. */
export const planeSlots: PlaneSlot[] = [];

/** Winner (selected creator) pose shared by the plane, particles and studio scenes. */
export const winner = { pos: new THREE.Vector3(), scale: 1, opacity: 1, planeOpacity: 1 };
export const product = { pos: new THREE.Vector3(), scale: 1, opacity: 0 };

import * as THREE from 'three';
import vert from '../shaders/imageDistortion.vert?raw';
import frag from '../shaders/imageDistortion.frag?raw';
import { bg } from '../experience/environment';

/** Shared geometry for every 4:5 card (geometry reuse). */
export const CARD_W = 2.4;
export const CARD_H = 3.0;
export const cardGeometry = new THREE.PlaneGeometry(CARD_W, CARD_H, 12, 12);

export function createImageMaterial(aspect = 0.8, seed = Math.random()): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uMap: { value: null },
      uHasMap: { value: 0 },
      uOpacity: { value: 1 },
      uVel: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: seed },
      uHover: { value: 0 },
      uAspect: { value: aspect },
      uImg: { value: aspect },
      uFogNear: { value: 18 },
      uFogFar: { value: 70 },
      uFog: { value: bg },
    },
  });
}

export function setMap(mat: THREE.ShaderMaterial, tex: THREE.Texture | null) {
  if (!tex || mat.uniforms.uMap.value === tex) return;
  mat.uniforms.uMap.value = tex;
  mat.uniforms.uHasMap.value = 1;
  const im = tex.image as { width?: number; height?: number } | undefined;
  if (im?.width && im?.height) mat.uniforms.uImg.value = im.width / im.height;
}

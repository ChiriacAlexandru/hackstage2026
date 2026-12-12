import * as THREE from 'three';

/** Shared texture cache: one decode per URL, GPU-friendly settings, explicit disposal. */
const cache = new Map<string, THREE.Texture>();
const pending = new Map<string, Promise<THREE.Texture | null>>();
const loader = new THREE.TextureLoader();
let maxAniso = 4;
export const setMaxAnisotropy = (n: number) => { maxAniso = Math.min(n, 8); };

export const getTexture = (url: string) => cache.get(url) ?? null;

export function loadTexture(url: string, onProgress?: () => void): Promise<THREE.Texture | null> {
  const hit = cache.get(url);
  if (hit) return Promise.resolve(hit);
  const inflight = pending.get(url);
  if (inflight) return inflight;
  const p = new Promise<THREE.Texture | null>((resolve) => {
    loader.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        cache.set(url, t);
        onProgress?.();
        resolve(t);
      },
      undefined,
      () => { onProgress?.(); resolve(null); },
    );
  });
  pending.set(url, p);
  p.finally(() => pending.delete(url));
  return p;
}

export function disposeTextures() {
  cache.forEach((t) => t.dispose());
  cache.clear();
}

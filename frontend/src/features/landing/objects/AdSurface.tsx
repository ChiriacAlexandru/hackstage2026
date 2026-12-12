import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ASSETS } from '../config/assets';
import { FOCUS_Z } from '../config/cameraPath';
import { exp, seg } from '../experience/state';
import { getTexture } from '../experience/textures';
import { createImageMaterial } from './imageMaterial';
import { winner } from '../experience/registry';

const W = 2.8, H = W * 16 / 9;
const CW = 540, CH = 960;

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * The advertisement: a 9:16 motion piece composited live on a canvas texture from the generated campaign imagery
 * (layered still + animated typography + waveform). It is NOT AI-generated video and is labelled accordingly.
 */
export function AdSurface() {
  const res = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mat = createImageMaterial(9 / 16, 0.3);
    mat.uniforms.uMap.value = tex; mat.uniforms.uHasMap.value = 1; mat.uniforms.uOpacity.value = 0;
    const frameGeo = new THREE.ShapeGeometry(roundedShape(W + 0.16, H + 0.16, 0.26), 12);
    const frameMat = new THREE.MeshBasicMaterial({ color: '#34132F', transparent: true, opacity: 0, depthWrite: false });
    const gc = document.createElement('canvas'); gc.width = gc.height = 128;
    const gx = gc.getContext('2d')!; const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,66,143,1)'); gr.addColorStop(0.5, 'rgba(255,66,143,0.35)'); gr.addColorStop(1, 'rgba(255,66,143,0)');
    gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(gc); glowTex.colorSpace = THREE.SRGBColorSpace;
    const glowGeo = new THREE.PlaneGeometry(W * 3, H * 1.5);
    const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    return { glowTex, cv, tex, mat, frameGeo, frameMat, glowGeo, glowMat, geo: new THREE.PlaneGeometry(W, H, 1, 1), group: new THREE.Group(), clockT: 0, lastDraw: 0 };
  }, []);
  useEffect(() => () => { res.tex.dispose(); res.mat.dispose(); res.frameGeo.dispose(); res.frameMat.dispose(); res.geo.dispose(); res.glowGeo.dispose(); res.glowMat.dispose(); res.glowTex.dispose(); }, [res]);

  useFrame(({ clock }, dt) => {
    const p = exp.progress;
    const show = seg(p, [0.79, 0.835]);
    const o = show * (1 - seg(p, [0.94, 0.96]) * 0);
    res.group.visible = o > 0.005;
    if (!res.group.visible) return;
    res.group.position.set(0, Math.sin(clock.elapsedTime * 0.7) * 0.05, FOCUS_Z + (1 - show) * 1.2);
    res.group.scale.setScalar(0.92 + show * 0.08);
    res.mat.uniforms.uOpacity.value = o;
    res.mat.uniforms.uTime.value = clock.elapsedTime;
    res.mat.uniforms.uVel.value = exp.velocity * 4;
    res.frameMat.opacity = o;
    res.glowMat.opacity = o * 0.5 * exp.dark;
    winner.opacity = 1 - seg(p, [0.78, 0.82]);
    // redraw ~30fps while visible and playing
    if (exp.adPaused && res.lastDraw > 0) return;
    res.clockT += exp.reduced ? 0 : dt;
    if (clock.elapsedTime - res.lastDraw < 1 / 30) return;
    res.lastDraw = clock.elapsedTime;
    drawAd(res.cv, res.clockT);
    res.tex.needsUpdate = true;
  });

  return (
    <primitive object={res.group}>
      <mesh geometry={res.glowGeo} material={res.glowMat} position={[0, 0, -0.4]} />
      <mesh geometry={res.frameGeo} material={res.frameMat} position={[0, 0, -0.03]} />
      <mesh geometry={res.geo} material={res.mat} />
    </primitive>
  );
}

function cover(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, scale: number, ox: number, oy: number) {
  const r = Math.max(CW / img.width, CH / img.height) * scale;
  const w = img.width * r, h = img.height * r;
  ctx.drawImage(img, (CW - w) / 2 + ox, (CH - h) / 2 + oy, w, h);
}

function drawAd(cv: HTMLCanvasElement, t: number) {
  const ctx = cv.getContext('2d'); if (!ctx) return;
  const loop = t % 8;
  ctx.fillStyle = '#210D24'; ctx.fillRect(0, 0, CW, CH);
  const tex = getTexture(ASSETS.nova.ad);
  if (tex?.image) cover(ctx, tex.image as CanvasImageSource & { width: number; height: number }, 1.04 + 0.035 * Math.sin(loop / 8 * Math.PI), Math.sin(t * 0.4) * 8, -10);
  // lower gradient for type
  const g = ctx.createLinearGradient(0, CH * 0.45, 0, CH);
  g.addColorStop(0, 'rgba(16,8,18,0)'); g.addColorStop(1, 'rgba(16,8,18,0.88)');
  ctx.fillStyle = g; ctx.fillRect(0, CH * 0.45, CW, CH * 0.55);
  // pulse ring behind product
  const pr = (t * 0.5) % 1;
  ctx.strokeStyle = `rgba(255,125,176,${0.35 * (1 - pr)})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(CW / 2, CH * 0.33, 120 + pr * 200, 0, Math.PI * 2); ctx.stroke();
  // headline: word reveal
  const words = ['Simte', 'ritmul.'];
  ctx.fillStyle = '#FFF9FB'; ctx.font = '112px "Instrument Serif", Georgia, serif'; ctx.textBaseline = 'alphabetic';
  words.forEach((w, i) => {
    const k = Math.min(1, Math.max(0, (loop - 0.4 - i * 0.35) / 0.7)); const e = 1 - (1 - k) ** 3;
    ctx.globalAlpha = e; ctx.fillText(w, 44, CH * 0.73 + i * 104 + (1 - e) * 30);
  });
  ctx.globalAlpha = 1;
  // product tag
  const tk = Math.min(1, Math.max(0, (loop - 1.4) / 0.8));
  ctx.globalAlpha = tk; ctx.font = '600 22px "Plus Jakarta Sans Variable", sans-serif'; ctx.fillStyle = '#FFD5E6';
  ctx.fillText('ROSE PULSE · CĂȘTI OVER-EAR', 44, CH * 0.73 + 150);
  // waveform
  ctx.fillStyle = '#FF7DB0';
  for (let i = 0; i < 36; i++) {
    const h = 6 + (Math.sin(t * 3.2 + i * 0.6) * 0.5 + 0.5) * 34 * (0.4 + 0.6 * Math.sin((i / 35) * Math.PI));
    ctx.fillRect(44 + i * 13, CH - 62 - h / 2, 7, h);
  }
  ctx.globalAlpha = 1;
  // honesty label
  ctx.fillStyle = 'rgba(16,8,18,0.55)'; ctx.fillRect(28, 28, 214, 36);
  ctx.fillStyle = '#FFF9FB'; ctx.font = '600 16px "Plus Jakarta Sans Variable", sans-serif';
  ctx.fillText('DEMO · compoziție motion', 42, 52);
}
export const AD_SIZE = { W, H };

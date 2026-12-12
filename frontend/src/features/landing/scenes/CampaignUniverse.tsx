import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ASSETS, CAMPAIGNS, campaignImg } from '../config/assets';
import { GALLERY_CENTER } from '../config/cameraPath';
import { QUALITY } from '../config/quality';
import { P } from '../config/scenes';
import { exp, lerp, seg } from '../experience/state';
import { getTexture } from '../experience/textures';
import { cardGeometry, createImageMaterial, setMap } from '../objects/imageMaterial';

const R = 11;
/** Curved gallery of campaigns arranged on a cylinder around GALLERY_CENTER; the centre column is the advertisement. */
function layout() {
  const items: { phi: number; y: number; url: string }[] = [];
  const rows: [number, number[]][] = [
    [0, [-72, -48, -24, 24, 48, 72]],
    [5.2, [-60, -36, -12, 12, 36, 60]],
  ];
  const urls = [...CAMPAIGNS.map((c) => campaignImg(c, 320)), ASSETS.nova.headphones, ASSETS.product.commercial];
  let k = 0;
  rows.forEach(([y, phis]) => phis.forEach((phi) => items.push({ phi, y, url: urls[k++ % urls.length] })));
  items.push({ phi: 0, y: 5.2, url: ASSETS.nova.headphones });
  return items.sort((a, b) => Math.abs(a.phi) + Math.abs(a.y) - (Math.abs(b.phi) + Math.abs(b.y)));
}

export function CampaignUniverse() {
  const items = useMemo(layout, []);
  const mats = useMemo(() => items.map((_, i) => createImageMaterial(0.8, i * 0.23)), [items]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  useFrame(({ clock }) => {
    const p = exp.progress, t = clock.elapsedTime;
    const n = QUALITY[exp.tier].gallery + 4;
    items.forEach((it, i) => {
      const m = refs.current[i], mat = mats[i];
      if (!m) return;
      const idx = Math.abs(it.phi) / 72 + Math.abs(it.y) / 12;
      const g = seg(p, [P.gallery[0] + idx * 0.012, P.gallery[0] + 0.03 + idx * 0.012]);
      m.visible = i < n && g > 0.004;
      if (!m.visible) return;
      const tex = getTexture(it.url); if (tex) setMap(mat, tex);
      const phi = THREE.MathUtils.degToRad(it.phi) * Math.max(0.5, exp.xScale);
      m.position.set(GALLERY_CENTER.x + Math.sin(phi) * R, it.y + Math.sin(t * 0.5 + i) * 0.1, GALLERY_CENTER.z - Math.cos(phi) * R);
      m.rotation.set(0, -phi, 0);
      m.scale.setScalar(lerp(0.6, 1.2, g));
      mat.uniforms.uOpacity.value = g * (it.phi === 0 && it.y === 0 ? 0 : 1);
      mat.uniforms.uTime.value = t;
      mat.uniforms.uFogNear.value = 40; mat.uniforms.uFogFar.value = 110;
    });
  });

  return <>{items.map((_, i) => <mesh key={i} ref={(m) => { refs.current[i] = m; }} geometry={cardGeometry} material={mats[i]} visible={false} />)}</>;
}

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioWaveform } from '../objects/AudioWaveform';
import { cardGeometry, createImageMaterial, setMap } from '../objects/imageMaterial';
import { ASSETS, campaignImg } from '../config/assets';
import { FOCUS_Z } from '../config/cameraPath';
import { exp, lerp, seg, win } from '../experience/state';
import { getTexture } from '../experience/textures';
import { P } from '../config/scenes';

/** Visual-generation fragments: campaign frames drift in, then converge on the centre where the ad resolves. */
const FRAGS = [
  { url: ASSETS.product.commercial, x: -1.2, y: 1.9, s: 0.62, r: 0.12, d: 0 },
  { url: campaignImg('music', 320), x: 1.3, y: 1.5, s: 0.5, r: -0.14, d: 0.15 },
  { url: campaignImg('tech', 320), x: -1.6, y: -0.9, s: 0.48, r: 0.1, d: 0.3 },
  { url: campaignImg('fashion', 320), x: 1.5, y: -1.4, s: 0.58, r: -0.08, d: 0.45 },
  { url: campaignImg('lifestyle', 320), x: 0.1, y: 2.9, s: 0.4, r: 0.05, d: 0.6 },
  { url: ASSETS.nova.headphones, x: 0.2, y: -2.9, s: 0.44, r: -0.06, d: 0.75 },
];

export function AIStudio() {
  const mats = useMemo(() => FRAGS.map((_, i) => createImageMaterial(0.8, i * 0.17)), []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  useFrame(({ clock }) => {
    const p = exp.progress, t = clock.elapsedTime;
    const conv = seg(p, P.converge);
    FRAGS.forEach((f, i) => {
      const m = refs.current[i], mat = mats[i];
      if (!m) return;
      const tex = getTexture(f.url); if (tex) setMap(mat, tex);
      const appear = seg(p, [P.studioFragments[0] + f.d * 0.07, P.studioFragments[0] + f.d * 0.07 + 0.03]);
      const gone = seg(p, [0.805, 0.835]);
      const op = appear * (1 - gone);
      m.visible = op > 0.004;
      if (!m.visible) return;
      const wob = Math.sin(t * 0.7 + i) * 0.08;
      const hx = f.x * Math.max(0.6, exp.xScale), hy = f.y;
      m.position.set(lerp(hx, 0, conv) + wob, lerp(hy, 0, conv) + Math.cos(t * 0.6 + i) * 0.06, FOCUS_Z + 0.3 + (1 - appear) * -2 + conv * 0.4);
      m.rotation.set(0, 0, f.r * (1 - conv));
      m.scale.setScalar(lerp(f.s, 0.24, conv) * (0.85 + appear * 0.15));
      mat.uniforms.uOpacity.value = op;
      mat.uniforms.uTime.value = t;
    });
  });

  return (
    <>
      {FRAGS.map((_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} geometry={cardGeometry} material={mats[i]} visible={false} />
      ))}
      <AudioWaveform
        getPose={() => ({ x: 0, y: -0.2, z: FOCUS_Z + 0.2, width: 3.0, amp: win(exp.progress, [0.69, 0.725], [0.775, 0.805]) * 0.9 })}
      />
    </>
  );
}

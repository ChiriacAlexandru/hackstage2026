import { Canvas } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { QUALITY } from '../config/quality';
import { CameraRig } from './CameraRig';
import { ExperienceController } from './ExperienceController';
import { Lighting } from './Lighting';
import { QualityManager } from './QualityManager';
import { exp } from './state';
import { bg } from './environment';
import { setMaxAnisotropy } from './textures';
import { CreatorUniverse } from '../scenes/CreatorUniverse';
import { AIMatching } from '../scenes/AIMatching';
import { DigitalTwin } from '../scenes/DigitalTwin';
import { AIStudio } from '../scenes/AIStudio';
import { Advertisement } from '../scenes/Advertisement';
import { CampaignUniverse } from '../scenes/CampaignUniverse';
import { FloatingParticles } from '../objects/FloatingParticles';

/** The single persistent WebGL canvas. One context for the whole story. */
export function ExperienceCanvas({ onContextLost }: { onContextLost: () => void }) {
  const dpr = useMemo(() => Math.min(window.devicePixelRatio || 1, QUALITY[exp.tier].dpr), []);
  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 40, near: 0.1, far: 160, position: [0, 0, 11] }}
      gl={{ antialias: exp.tier === 'high', powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl, scene }) => {
        setMaxAnisotropy(gl.capabilities.getMaxAnisotropy());
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        scene.background = bg;
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onContextLost(); });
      }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden="true"
    >
      <ExperienceController />
      <CameraRig />
      <Lighting />
      <QualityManager />
      <FloatingParticles />
      <CreatorUniverse />
      <AIMatching />
      <DigitalTwin />
      <AIStudio />
      <Advertisement />
      <CampaignUniverse />
    </Canvas>
  );
}

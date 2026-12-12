import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Soft studio lighting: procedural room environment for reflections + rose key light + cool rim. */
export function Lighting() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pm.fromScene(room, 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.9;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); room.dispose(); };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.35} color="#FFD5E6" />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#FFE3EE" />
      <directionalLight position={[-6, 2, -4]} intensity={1.4} color="#FF428F" />
      <pointLight position={[0, -3, 4]} intensity={8} color="#F379AA" distance={20} />
    </>
  );
}

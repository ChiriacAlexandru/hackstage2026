import { useEffect, useMemo, useRef } from 'react';
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js';
import { createRoot, extend, useFrame, type RootState } from '@react-three/fiber';
import {
  BufferAttribute,
  BufferGeometry,
  MathUtils,
  Points,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector4,
} from 'three';
import { particlesFragment, particlesVertex, skyFragment, skyVertex } from './universeShaders';

extend({ BufferAttribute, BufferGeometry, Points, ShaderMaterial });

type Motion = { p: number; x: number; y: number };
type Props = { motion: Motion; onFailure: () => void };

function quality(width: number) {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (width <= 760 || (memory && memory <= 2)) return { dpr: 1, stars: 1800, columns: 45 };
  if (width <= 1080 || navigator.hardwareConcurrency <= 4)
    return { dpr: 1.35, stars: 4800, columns: 84 };
  return { dpr: 1.65, stars: 10500, columns: 143 };
}

// A repeatable field for reversible camera travel. The third component is a
// per-point random seed, interpreted as depth or dispersion in the shaders.
function samples(count: number, columns?: number) {
  const xyz = new Float32Array(count * 3);
  let seed = 822;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    xyz[i * 3] = columns ? ((i % columns) + 0.5) / columns : random() * 2.4 - 1.2;
    xyz[i * 3 + 1] = columns
      ? (Math.floor(i / columns) + 0.5) / (count / columns)
      : random() * 2.4 - 1.2;
    xyz[i * 3 + 2] = random();
  }
  return xyz;
}

function Field({ motion, tier }: { motion: Motion; tier: ReturnType<typeof quality> }) {
  const particles = useRef<Points>(null);
  const stars = useMemo(() => samples(tier.stars), [tier.stars]);
  const grid = useMemo(
    () => samples(tier.columns * Math.round((tier.columns * 4) / 3), tier.columns),
    [tier.columns],
  );
  // Pass uniforms to the material constructor. Fiber copies individual values
  // from a uniforms prop, which would disconnect the scroll updates below.
  const sky = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uDpr: { value: 1 },
    }),
    [],
  );
  const effects = useMemo(
    () => ({
      ...sky,
      uSize: { value: new Vector2() },
      uFrame: { value: new Vector4() },
      uCrop: { value: new Vector2() },
      uPortrait: { value: null as Texture | null },
      uColumns: { value: tier.columns },
    }),
    [tier.columns, sky],
  );
  useEffect(() => () => effects.uPortrait.value?.dispose(), [effects]);

  useFrame(({ camera, gl, size }, delta) => {
    const { p, x, y } = motion;
    const depth =
      11 * MathUtils.smoothstep(p, 0, 0.35) +
      3 * MathUtils.smoothstep(p, 0.4, 0.64) -
      13 * MathUtils.smoothstep(p, 0.89, 1);
    const curve = Math.sin(depth * 0.42);
    camera.position.set(x * 0.15 + curve * 0.36, -y * 0.1 + 0.21 * Math.sin(depth), 6 - depth);
    camera.rotation.z = 0.032 * curve;
    sky.uDpr.value = gl.getPixelRatio();
    sky.uScroll.value = p;
    sky.uTime.value += Math.min(delta, 0.06);
    if (!particles.current) return;
    particles.current.visible = p > 0.745 && p < 0.815;
    effects.uSize.value.set(size.width, size.height);

    // Sample the already loaded responsive image; no duplicate download.
    if (p < 0.5 || p >= 0.657) return;
    const portrait = document.querySelector<HTMLImageElement>('img[data-twin]');
    if (!portrait?.complete || !portrait.naturalWidth) return;
    if (effects.uPortrait.value?.image !== portrait) {
      effects.uPortrait.value?.dispose();
      effects.uPortrait.value = new Texture(portrait);
      effects.uPortrait.value.needsUpdate = true;
    }
    if (p <= 0.598) return;
    const { left, top, width, height } = portrait.getBoundingClientRect();
    if (!width || !height) return;
    const canvas = gl.domElement.getBoundingClientRect();
    const crop = width / height / (portrait.naturalWidth / portrait.naturalHeight);
    effects.uCrop.value.set(Math.min(crop, 1), Math.min(1 / crop, 1));
    effects.uFrame.value.set(
      left - canvas.left + width / 2,
      canvas.bottom - top - height / 2,
      width,
      height,
    );
    particles.current.visible = true;
  });

  return (
    <>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          args={[{ uniforms: sky }]}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </points>
      <points ref={particles} renderOrder={1} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[grid, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          args={[{ uniforms: effects }]}
          vertexShader={particlesVertex}
          fragmentShader={particlesFragment}
        />
      </points>
    </>
  );
}

export default function UniverseCanvas({ motion, onFailure }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const failure = useRef(onFailure);
  failure.current = onFailure;

  useEffect(() => {
    const canvas = ref.current!;
    let active = true;
    let root: ReturnType<typeof createRoot> | undefined;
    let state: RootState | undefined;
    let budget = 1;
    const reduceBudget = () => {
      if (budget === 1) {
        budget = 0.8;
        resize();
      }
    };
    const fail = () => {
      if (active) failure.current();
    };
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas.parentElement!;
      if (!state || !width || !height) return;
      state.setSize(width, height);
      state.setDpr(Math.min(window.devicePixelRatio, quality(width).dpr) * budget);
    };
    const visibility = () => state?.setFrameloop(document.hidden ? 'never' : 'always');
    const observer = new ResizeObserver(resize);
    // Defer context acquisition past StrictMode's mount/cleanup probe. Use
    // the actual canvas for detection so unsupported devices get HTML only.
    async function init() {
      if (!active) return;
      const context = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
      if (!context) return fail();
      canvas.addEventListener('webglcontextlost', fail);
      root = createRoot(canvas);
      const tier = quality(canvas.clientWidth);
      await root.configure({
        gl: { context, antialias: false, alpha: true },
        camera: { fov: 50, position: [0, 0, 6], near: 0.1, far: 48 },
        dpr: Math.min(window.devicePixelRatio, tier.dpr),
        onCreated: (current) => {
          if (!active) return;
          state = current;
          visibility();
          observer.observe(canvas.parentElement!);
          document.addEventListener('visibilitychange', visibility);
        },
      });
      if (active)
        root.render(
          <>
            <PerformanceMonitor iterations={6} onDecline={reduceBudget} />
            <Field motion={motion} tier={tier} />
          </>,
        );
    }
    queueMicrotask(() => {
      void init().catch(fail);
    });
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', fail);
      root?.unmount();
    };
  }, [motion]);

  return (
    <div
      aria-hidden="true"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        zIndex: 2,
        inset: 0,
      }}
    >
      <canvas ref={ref} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

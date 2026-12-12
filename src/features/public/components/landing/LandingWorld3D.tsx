import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const PHI = (1 + Math.sqrt(5)) / 2;

const ICOSA_VERTS: Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => {
  const len = Math.hypot(x!, y!, z!);
  return { x: x! / len, y: y! / len, z: z! / len };
});

const ICOSA_EDGES: Array<[number, number]> = [
  [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
  [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
  [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
  [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
  [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
];

const OCTA_VERTS: Vec3[] = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];

const OCTA_EDGES: Array<[number, number]> = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '');
  if (clean.length !== 6) return `rgba(212, 155, 174, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rotatePoint(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const cosZ = Math.cos(az);
  const sinZ = Math.sin(az);
  const x3 = x1 * cosZ - y2 * sinZ;
  const y3 = x1 * sinZ + y2 * cosZ;

  return { x: x3, y: y3, z: z2 };
}

function zoneWeight(progress: number, start: number, peakStart: number, peakEnd: number, end: number): number {
  if (progress <= start || progress >= end) return 0;
  if (progress >= peakStart && progress <= peakEnd) return 1;
  if (progress < peakStart) return (progress - start) / Math.max(0.001, peakStart - start);
  return 1 - (progress - peakEnd) / Math.max(0.001, end - peakEnd);
}

/**
 * Lume 3D continuă pe Canvas pentru întregul Landing Page:
 * reacționează la scrollProgress (0..1) și mișcarea cursorului, tranziționând fluid între:
 * 1) Hero: Icosaedru neural + podea perspectivă + reflectoare
 * 2) Median (KPI / Creatori / Workflow): Inele orbitale 3D + octaedre wireframe
 * 3) AI & Control: Elice dublă / val neural 3D
 * 4) Final CTA: Portal tunel de inele concentrice 3D
 */
export function LandingWorld3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const primaryHex = styles.getPropertyValue('--primary') || '#D49BAE';
    const mutedHex = styles.getPropertyValue('--muted-on-dark') || '#C5B5BF';
    const surfaceHex = styles.getPropertyValue('--surface') || '#FFFFFF';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const particles: Array<Vec3 & { speed: number }> = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 200) / 100 - 1,
      y: ((i * 41) % 200) / 100 - 1,
      z: ((i * 29) % 160) / 100 - 0.8,
      speed: 0.25 + (i % 5) * 0.11,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let targetScroll = 0;
    let smoothScroll = 0;
    const startTime = performance.now();

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateScroll();
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });

    const drawWireframe = (
      verts: Vec3[],
      edges: Array<[number, number]>,
      cx: number,
      cy: number,
      radius: number,
      ax: number,
      ay: number,
      az: number,
      alphaScale: number,
    ) => {
      if (alphaScale <= 0.01) return;
      const fov = 3.2;
      const projected = verts.map((v) => {
        const r = rotatePoint(v, ax, ay, az);
        const scale = fov / (fov + r.z);
        return {
          x: cx + r.x * radius * scale,
          y: cy + r.y * radius * scale,
          z: r.z,
          scale,
        };
      });

      for (const [aIdx, bIdx] of edges) {
        const a = projected[aIdx]!;
        const b = projected[bIdx]!;
        const depth = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.05, Math.min(0.32, 0.22 - depth * 0.11)) * alphaScale;
        ctx.strokeStyle = hexToRgba(primaryHex, alpha);
        ctx.lineWidth = depth < 0 ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const p of projected) {
        const alpha = Math.max(0.15, Math.min(0.68, 0.45 - p.z * 0.2)) * alphaScale;
        const r = Math.max(1.6, 3.2 * p.scale);
        ctx.fillStyle = hexToRgba(surfaceHex, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawFrame = (now: number) => {
      const t = reduceMotion ? 0.6 : (now - startTime) * 0.001;
      smoothX += (mouseX - smoothX) * 0.06;
      smoothY += (mouseY - smoothY) * 0.06;
      smoothScroll += (targetScroll - smoothScroll) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 960;
      const p = smoothScroll;

      // Spotlight principal ce urmărește ușor scroll-ul și mouse-ul
      const spotX = width * (0.5 + Math.sin(p * Math.PI * 2) * 0.22 + smoothX * 0.06);
      const spotY = height * (0.45 - smoothY * 0.05);
      const glow = ctx.createRadialGradient(spotX, spotY, 20, spotX, spotY, Math.max(width, height) * 0.58);
      glow.addColorStop(0, hexToRgba(primaryHex, 0.14));
      glow.addColorStop(0.5, hexToRgba(primaryHex, 0.04));
      glow.addColorStop(1, hexToRgba(primaryHex, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 1. ZONA HERO (0.0 - 0.34): Podea perspectivă + Icosaedru neural
      const heroW = zoneWeight(p, -0.1, 0, 0.14, 0.34);
      if (heroW > 0.01) {
        const horizonY = height * 0.62;
        const vanishX = width * 0.5 + smoothX * 36;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, horizonY, width, height - horizonY);
        ctx.clip();

        const linesCount = 14;
        for (let i = -linesCount; i <= linesCount; i++) {
          const ratio = i / linesCount;
          ctx.strokeStyle = hexToRgba(primaryHex, 0.09 * heroW * (1 - Math.abs(ratio) * 0.55));
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(vanishX + ratio * 36, horizonY);
          ctx.lineTo(vanishX + ratio * width * 1.15, height);
          ctx.stroke();
        }
        const rows = 8;
        const offset = (t * 0.45) % 1;
        for (let r = 0; r < rows; r++) {
          const prog = (r + offset) / rows;
          const eased = prog * prog;
          const y = horizonY + eased * (height - horizonY);
          ctx.strokeStyle = hexToRgba(primaryHex, 0.11 * heroW * eased);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        ctx.restore();

        drawWireframe(
          ICOSA_VERTS,
          ICOSA_EDGES,
          isDesktop ? width * 0.74 : width * 0.5,
          isDesktop ? height * 0.48 : height * 0.66,
          isDesktop ? Math.min(width, height) * 0.34 : Math.min(width, height) * 0.28,
          t * 0.26 + smoothY * 0.35,
          t * 0.42 + smoothX * 0.45,
          t * 0.12,
          heroW,
        );
      }

      // 2. ZONA MEDIANĂ (0.16 - 0.68): Inele orbitale 3D + Octaedre pe flancuri
      const midW = zoneWeight(p, 0.14, 0.3, 0.52, 0.68);
      if (midW > 0.01) {
        const ringCx = width * 0.5 + smoothX * 28;
        const ringCy = height * 0.5 + smoothY * 22;
        const baseR = Math.min(width, height) * 0.42;

        for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
          const pts = 48;
          const tiltX = 1.05 + ringIdx * 0.45 + smoothY * 0.2;
          const tiltY = (ringIdx === 0 ? 1 : -1) * (t * 0.22 + p * 2.4) + smoothX * 0.25;
          ctx.beginPath();
          for (let i = 0; i <= pts; i++) {
            const ang = (i / pts) * Math.PI * 2;
            const rPt = rotatePoint({ x: Math.cos(ang), y: Math.sin(ang), z: 0 }, tiltX, tiltY, ringIdx * 0.6);
            const scale = 3.2 / (3.2 + rPt.z);
            const sx = ringCx + rPt.x * baseR * (1 + ringIdx * 0.22) * scale;
            const sy = ringCy + rPt.y * baseR * (1 + ringIdx * 0.22) * scale;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = hexToRgba(ringIdx === 0 ? primaryHex : mutedHex, 0.16 * midW);
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }

        drawWireframe(
          OCTA_VERTS,
          OCTA_EDGES,
          width * 0.14,
          height * (0.38 + (0.4 - p) * 0.3),
          Math.min(width, height) * 0.12,
          t * 0.35 + p * 3,
          t * 0.45,
          0.3,
          midW * 0.85,
        );
        drawWireframe(
          OCTA_VERTS,
          OCTA_EDGES,
          width * 0.86,
          height * (0.64 - (0.4 - p) * 0.3),
          Math.min(width, height) * 0.14,
          -t * 0.3,
          t * 0.4 + p * 2.5,
          -0.4,
          midW * 0.85,
        );
      }

      // 3. ZONA AI & CONTROL (0.50 - 0.92): Elice dublă / val neural 3D
      const aiW = zoneWeight(p, 0.48, 0.64, 0.8, 0.94);
      if (aiW > 0.01) {
        const nodes = 20;
        const spanW = width * 0.82;
        const startX = width * 0.09;
        const centerY = height * 0.52;

        const strandA: Array<{ x: number; y: number; scale: number }> = [];
        const strandB: Array<{ x: number; y: number; scale: number }> = [];

        for (let i = 0; i < nodes; i++) {
          const u = i / (nodes - 1);
          const phase = u * Math.PI * 3.2 + t * 1.1 + p * 5;
          const xNorm = startX + u * spanW;
          const amp = isDesktop ? 85 : 46;

          const zA = Math.sin(phase) * 0.65;
          const scaleA = 3 / (3 + zA);
          strandA.push({
            x: xNorm + smoothX * 18 * scaleA,
            y: centerY + Math.cos(phase) * amp * scaleA + smoothY * 14,
            scale: scaleA,
          });

          const zB = Math.sin(phase + Math.PI) * 0.65;
          const scaleB = 3 / (3 + zB);
          strandB.push({
            x: xNorm + smoothX * 18 * scaleB,
            y: centerY + Math.cos(phase + Math.PI) * amp * scaleB + smoothY * 14,
            scale: scaleB,
          });
        }

        for (let i = 0; i < nodes; i++) {
          const a = strandA[i]!;
          const b = strandB[i]!;
          ctx.strokeStyle = hexToRgba(mutedHex, 0.12 * aiW);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          if (i > 0) {
            const prevA = strandA[i - 1]!;
            const prevB = strandB[i - 1]!;
            ctx.strokeStyle = hexToRgba(primaryHex, 0.22 * aiW);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(prevA.x, prevA.y);
            ctx.lineTo(a.x, a.y);
            ctx.stroke();

            ctx.strokeStyle = hexToRgba(mutedHex, 0.16 * aiW);
            ctx.beginPath();
            ctx.moveTo(prevB.x, prevB.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }

          ctx.fillStyle = hexToRgba(surfaceHex, 0.42 * aiW);
          ctx.beginPath();
          ctx.arc(a.x, a.y, 2.5 * a.scale, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = hexToRgba(primaryHex, 0.45 * aiW);
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.3 * b.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. ZONA CTA FINAL (0.76 - 1.0): Tunel portal 3D în perspectivă
      const ctaW = zoneWeight(p, 0.74, 0.88, 1.0, 1.15);
      if (ctaW > 0.01) {
        const portalCx = width * 0.5 + smoothX * 26;
        const portalCy = height * 0.54 + smoothY * 20;
        const rings = 7;
        for (let r = 0; r < rings; r++) {
          const depth = ((r / rings) + (t * 0.18)) % 1;
          const radius = (0.12 + depth * 0.55) * Math.max(width, height) * 0.75;
          const alpha = Math.sin(depth * Math.PI) * 0.2 * ctaW;
          ctx.strokeStyle = hexToRgba(primaryHex, alpha);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(portalCx, portalCy, radius, radius * 0.56, smoothX * 0.08, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 5. Câmp de particule 3D global cu paralaxă la scroll
      for (const pt of particles) {
        const scrolledY = ((pt.y + p * 1.8 * pt.speed + 1) % 2) - 1;
        const r = rotatePoint(
          { x: pt.x, y: scrolledY, z: pt.z },
          t * 0.06 * pt.speed + smoothY * 0.12,
          t * 0.09 * pt.speed + smoothX * 0.12,
          0,
        );
        const scale = 2.6 / (2.6 + r.z);
        const sx = width * 0.5 + r.x * width * 0.48 * scale;
        const sy = height * 0.5 + r.y * height * 0.48 * scale;
        const size = Math.max(1, 2.1 * scale);
        const alpha = Math.max(0.08, Math.min(0.4, 0.26 - r.z * 0.14));
        ctx.fillStyle = hexToRgba(primaryHex, alpha);
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', updateScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full"
    />
  );
}

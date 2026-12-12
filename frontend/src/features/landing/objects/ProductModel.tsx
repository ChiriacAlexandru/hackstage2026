import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { exp } from '../experience/state';
import { product } from '../experience/registry';

function lathe(points: [number, number][], seg = 64) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/** Procedural over-ear headphones: tubular headband + padded inner band, yokes, lathed ear cups, torus cushions, rose-gold rings. */
function buildHeadphones() {
  const g = new THREE.Group();
  const mats = {
    shell: new THREE.MeshPhysicalMaterial({ color: '#F379AA', roughness: 0.32, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.3 }),
    deep: new THREE.MeshPhysicalMaterial({ color: '#711343', roughness: 0.45, metalness: 0.1, clearcoat: 0.6, envMapIntensity: 1 }),
    leather: new THREE.MeshStandardMaterial({ color: '#34132F', roughness: 0.78, metalness: 0.0 }),
    metal: new THREE.MeshStandardMaterial({ color: '#F4C2B4', roughness: 0.22, metalness: 1, envMapIntensity: 1.5 }),
    mesh: new THREE.MeshStandardMaterial({ color: '#1a0a1c', roughness: 0.9 }),
  };
  const geos: THREE.BufferGeometry[] = [];
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = g) => {
    geos.push(geo); const m = new THREE.Mesh(geo, mat); parent.add(m); return m;
  };

  // headband (arched tube) + inner padded band
  const arch = new THREE.EllipseCurve(0, 0.05, 1.46, 1.62, 0, Math.PI, false, 0);
  const pts = arch.getPoints(80).map((p) => new THREE.Vector3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(pts);
  add(new THREE.TubeGeometry(curve, 120, 0.1, 20, false), mats.shell);
  const inner = new THREE.EllipseCurve(0, 0.0, 1.32, 1.46, 0.25, Math.PI - 0.25, false, 0);
  const ip = inner.getPoints(60).map((p) => new THREE.Vector3(p.x, p.y, 0));
  const innerMesh = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ip), 80, 0.09, 14, false), mats.leather);
  innerMesh.scale.set(1, 1, 2.2);
  innerMesh.position.y = -0.04;

  for (const s of [-1, 1]) {
    const cup = new THREE.Group();
    cup.position.set(s * 1.46, -0.38, 0);
    cup.rotation.z = s * -Math.PI / 2; // axis (lathe Y) now points along ±X (outward)
    // ear cup shell
    const shell = add(lathe([[0.0, 0.0], [0.56, 0.0], [0.66, 0.05], [0.7, 0.16], [0.68, 0.28], [0.6, 0.37], [0.42, 0.42], [0.0, 0.43]]), mats.shell, cup);
    shell.scale.set(1, 1, 0.84);
    // outer plate + metal ring
    const plate = add(lathe([[0, 0.43], [0.4, 0.43], [0.43, 0.445], [0.4, 0.46], [0, 0.46]]), mats.deep, cup);
    plate.scale.set(1, 1, 0.84);
    const ring = add(new THREE.TorusGeometry(0.43, 0.022, 16, 64), mats.metal, cup);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.45; ring.scale.set(1, 0.84, 1);
    // cushion (inner side)
    const cush = add(new THREE.TorusGeometry(0.5, 0.17, 24, 64), mats.leather, cup);
    cush.rotation.x = Math.PI / 2; cush.position.y = -0.1; cush.scale.set(1, 0.84, 1.1);
    const speaker = add(lathe([[0, -0.1], [0.36, -0.1], [0.36, -0.02], [0, -0.02]]), mats.mesh, cup);
    speaker.scale.set(1, 1, 0.84);
    g.add(cup);
    // yoke stem + hinge
    const stem = add(new THREE.CapsuleGeometry(0.075, 0.4, 8, 16), mats.metal);
    stem.position.set(s * 1.46, 0.06, 0);
    const hinge = add(new THREE.SphereGeometry(0.13, 24, 24), mats.metal);
    hinge.position.set(s * 1.46, -0.16, 0);
  }
  return { group: g, mats, geos };
}

export function ProductModel() {
  const built = useMemo(buildHeadphones, []);
  useEffect(() => () => {
    built.geos.forEach((g) => g.dispose());
    Object.values(built.mats).forEach((m) => m.dispose());
  }, [built]);
  const all = useMemo(() => Object.values(built.mats), [built]);
  useEffect(() => { all.forEach((m) => { m.transparent = true; }); }, [all]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = built.group;
    g.visible = product.opacity > 0.01;
    g.position.copy(product.pos);
    g.position.y += Math.sin(t * 0.8) * 0.12;
    const s = product.scale * 0.9;
    g.scale.setScalar(s);
    const p = exp.progress;
    g.rotation.y = p * 16 + t * 0.25 + exp.pointer.x * 0.25;
    g.rotation.x = 0.12 + exp.pointer.y * 0.1 + Math.sin(t * 0.5) * 0.04;
    g.rotation.z = Math.sin(t * 0.4) * 0.05;
    all.forEach((m) => { m.opacity = product.opacity; });
  });
  return <primitive object={built.group} />;
}

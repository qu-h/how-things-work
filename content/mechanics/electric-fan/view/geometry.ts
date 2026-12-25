import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Path, Shape,
  TubeGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TURN = 2 * Math.PI;
export type Triple = readonly [number, number, number];

/** Smooth tube through the given points. */
export function curveOf(points: readonly Triple[], closed = false) {
  return new CatmullRomCurve3(points.map(p => new Vector3(...p)), closed, 'centripetal');
}
export function tube(points: readonly Triple[], radius: number, segments = 64, closed = false) {
  return new TubeGeometry(curveOf(points, closed), segments, radius, 8, closed);
}

/** Surface of revolution about the z axis from (radius, z) pairs. */
export function turned(profile: readonly (readonly [number, number])[], segments = 96) {
  return new LatheGeometry(profile.map(([r, z]) => new Vector2(r, z)), segments).rotateX(Math.PI / 2);
}

export function disc(radius: number, holes: Path[], depth: number) {
  const shape = new Shape().absarc(0, 0, radius, 0, TURN);
  shape.holes.push(...holes);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 64 });
}
export const circle = (radius: number, x = 0, y = 0) => new Path().absarc(x, y, radius, 0, TURN, true);

/** Curved ventilation slot centred on the given angle. */
export function slot(angle: number, inner: number, outer: number, half: number) {
  const middle = (inner + outer) / 2;
  const end = (outer - inner) / 2;
  const a = angle - half;
  const b = angle + half;
  return new Path()
    .absarc(0, 0, outer, a, b, false)
    .absarc(middle * Math.cos(b), middle * Math.sin(b), end, b, b + Math.PI, false)
    .absarc(0, 0, inner, b, a, true)
    .absarc(middle * Math.cos(a), middle * Math.sin(a), end, a + Math.PI, a + TURN, false);
}

/** Gear lying flat, tooth 0 pointing along +x, centred on its own height. */
export function gear(count: number, pitch: number, thickness: number, bore: number) {
  const step = TURN / count;
  const module = 2 * pitch / count;
  const root = pitch - 1.1 * module;
  const tip = pitch + 0.85 * module;
  const shape = new Shape();
  for (let i = 0; i < count; i++) {
    for (const [offset, r] of [[-0.31, root], [-0.12, tip], [0.12, tip], [0.31, root]] as const) {
      const a = (i + offset) * step;
      if (i || offset > -0.3) shape.lineTo(r * Math.cos(a), r * Math.sin(a));
      else shape.moveTo(r * Math.cos(a), r * Math.sin(a));
    }
  }
  shape.closePath();
  shape.holes.push(circle(bore));
  const bevel = 0.04;
  return new ExtrudeGeometry(shape, {
    depth: thickness - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 48,
  }).translate(0, 0, bevel - thickness / 2).rotateX(-Math.PI / 2);
}

/** Right-handed helix along z. */
export function helix(radius: number, pitch: number, from: number, to: number, thread: number) {
  const turns = Math.abs(to - from) / pitch;
  const segments = Math.ceil(turns * 16);
  const points = Array.from({ length: segments + 1 }, (_, i) => {
    const z = from + (to - from) * i / segments;
    const a = z / pitch * TURN;
    return [radius * Math.cos(a), radius * Math.sin(a), z] as const;
  });
  return tube(points, thread, points.length * 2);
}

/** Wire coil wound around a tooth that points along +x. */
export function coil(inner: number, outer: number, width: number, length: number) {
  const loops: BufferGeometry[] = [];
  const wire = 0.115;
  for (let layer = 0; layer < 2; layer++) {
    for (let x = inner; x <= outer; x += 2 * wire) {
      const y = width / 2 + layer * 2 * wire;
      const z = length / 2 + layer * 2 * wire;
      const c = 0.35;
      loops.push(tube([
        [x, y, -z + c], [x, y, 0], [x, y, z - c], [x, y - c, z], [x, c - y, z], [x, -y, z - c],
        [x, -y, 0], [x, -y, c - z], [x, c - y, -z], [x, y - c, -z],
      ], wire, 64, true));
    }
  }
  return mergeGeometries(loops);
}

/** One blade around angle 0. The leading edge sits at the back so clockwise rotation throws air forwards. */
export function blade(root: number, tip: number) {
  const along = 32;
  const across = 20;
  const depth = 3;
  const positions: number[] = [];
  const index: number[] = [];
  for (const side of [1, -1]) {
    const base = positions.length / 3;
    for (let i = 0; i <= along; i++) {
      for (let j = 0; j <= across; j++) {
        const u = i / along;
        const v = 2 * j / across - 1;
        const span = 0.85 + 0.85 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.1));
        // Rounded tip corners.
        const r = root + (tip - root) * u * (1 - 0.16 * v ** 4);
        const a = v * span / 2 + 0.28 * u;
        const edge = Math.sqrt(Math.max(0, (1 - v ** 2) * (1 - u ** 6)));
        const z = depth / 2 * v * (0.75 + 0.25 * u) - 0.35 * (1 - v ** 2) + side * 0.09 * edge;
        positions.push(r * Math.cos(a), r * Math.sin(a), z);
      }
    }
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < across; j++) {
        const a = base + i * (across + 1) + j;
        const b = a + across + 1;
        if (side > 0) index.push(a, b, a + 1, b, b + 1, a + 1);
        else index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Steel cross-section: outer ring with eight pole teeth ending in wide shoes. */
export function statorCore(inner: number, outer: number, depth: number) {
  const back = outer - 0.62;
  const pieces: BufferGeometry[] = [disc(outer, [circle(back)], depth)];
  for (let k = 0; k < 8; k++) {
    const tooth = new Shape();
    tooth.absarc(0, 0, inner, -0.33, 0.33, false);
    tooth.lineTo(inner + 0.4, 0.5);
    tooth.lineTo(back + 0.1, 0.5);
    tooth.lineTo(back + 0.1, -0.5);
    tooth.lineTo(inner + 0.4, -0.5);
    pieces.push(new ExtrudeGeometry(tooth, { depth, bevelEnabled: false }).rotateZ(k * Math.PI / 4));
  }
  return mergeGeometries(pieces).translate(0, 0, -depth / 2);
}

/** Curved slab spanning `half` radians on both sides of +x. */
export function sector(inner: number, outer: number, half: number, depth: number) {
  const shape = new Shape().absarc(0, 0, outer, -half, half, false).absarc(0, 0, inner, half, -half, true);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -depth / 2);
}

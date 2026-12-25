import { useMemo, useRef } from 'react';
import { Color, Object3D, type Group, type InstancedMesh, type Mesh, type MeshStandardMaterial } from 'three';
import { SYNC_RPM } from '../model';
import { circle, coil, disc, helix, sector, slot, statorCore, tube, turned } from './geometry';
import { Part, useLive } from './live';
import { colors } from './parts';

const quarter = [0, 1, 2, 3].map(k => k * Math.PI / 2);
/** Axial distance between worm threads: the tooth spacing of the worm wheel. */
export const wormPitch = 2 * Math.PI * 2.4 / 24;

function Winding({ id, offset }: { id: 'main' | 'auxiliary'; offset: number }) {
  const geometry = useMemo(() => coil(3.62, 4.25, 1.3, 4.3), []);
  const group = useRef<Group>(null);
  useLive(({ state }) => group.current!.children.forEach(child => {
    ((child as Mesh).material as MeshStandardMaterial).emissiveIntensity = 0.7 * Math.abs(state[id]);
  }));
  return <Part id={id}><group ref={group}>{quarter.map(a =>
    <mesh key={a} geometry={geometry} rotation-z={a + offset} castShadow>
      <meshStandardMaterial color={colors[id]} emissive={colors[id]} metalness={0.35} roughness={0.35} />
    </mesh>)}</group></Part>;
}

export function Stator() {
  const core = useMemo(() => statorCore(3.08, 5.1, 4), []);
  return <>
    <Part id="stator"><mesh geometry={core} castShadow receiveShadow>
      <meshStandardMaterial color={colors.stator} metalness={0.6} roughness={0.42} />
    </mesh></Part>
    <Winding id="main" offset={0} />
    <Winding id="auxiliary" offset={Math.PI / 4} />
  </>;
}

/** Four poles in the air gap, with arcs leaving each north pole for its south neighbours. */
export function Field() {
  const group = useRef<Group>(null);
  const pole = useMemo(() => sector(2.88, 3.06, Math.PI / 4 - 0.1, 5.4), []);
  const lines = useMemo(() => [0.12, 0.34].map((start, i) => {
    const at = (a: number, r: number) => [r * Math.cos(a), r * Math.sin(a), 2.72] as const;
    const end = Math.PI / 2 - start;
    const dip = i ? 2.25 : 1.6;
    return tube([at(start, 2.9), at(start + 0.1, (dip + 2.9) / 2), at(Math.PI / 4, dip),
      at(end - 0.1, (dip + 2.9) / 2), at(end, 2.9)], 0.05);
  }), []);
  useLive(({ state }) => {
    group.current!.rotation.z = state.fieldAngle;
    group.current!.traverse(o => { o.userData.gain = state.field; });
  });
  return <Part id="field"><group ref={group}>{quarter.map((a, k) => <group key={a} rotation-z={a}>
    <mesh geometry={pole}><meshBasicMaterial color={k % 2 ? '#2f6fed' : '#ef3b3b'} toneMapped={false} /></mesh>
    {lines.map((line, i) => <mesh key={i} geometry={line}><meshBasicMaterial color="#fff3b0" /></mesh>)}
  </group>)}</group></Part>;
}

const BARS = 18;
const cold = new Color('#cfd6da');
const hot = new Color('#ffb300');

/** Squirrel-cage rotor on the shaft that runs from the blades to the worm. */
export function Rotor() {
  const group = useRef<Group>(null);
  const bars = useRef<InstancedMesh>(null);
  const endRing = useMemo(() => disc(2.72, [circle(1.9)], 0.3), []);
  const thread = useMemo(() => helix(0.55, wormPitch, -3.9, -7.3, 0.17), []);
  const color = useMemo(() => new Color(), []);
  function place(mesh: InstancedMesh | null) {
    bars.current = mesh;
    if (!mesh) return;
    const bar = new Object3D();
    for (let i = 0; i < BARS; i++) {
      const a = i / BARS * 2 * Math.PI;
      bar.position.set(2.66 * Math.cos(a), 2.66 * Math.sin(a), 0);
      // Bars are skewed on real rotors to smooth the torque.
      bar.quaternion.setFromAxisAngle(bar.position.clone().normalize(), 0.14);
      bar.updateMatrix();
      mesh.setMatrixAt(i, bar.matrix);
      mesh.setColorAt(i, cold);
    }
  }
  useLive(({ state }) => {
    group.current!.rotation.z = -state.rotor;
    const slip = Math.min(1, 3 * (1 - state.rpm / SYNC_RPM));
    for (let i = 0; i < BARS; i++) {
      const a = i / BARS * 2 * Math.PI - state.rotor - state.fieldAngle;
      const induced = state.field * slip * Math.abs(Math.cos(2 * a));
      bars.current!.setColorAt(i, color.lerpColors(cold, hot, Math.min(1, 2.6 * induced)));
    }
    bars.current!.instanceColor!.needsUpdate = true;
  });
  return <group ref={group}>
    <Part id="rotor">
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[2.66, 2.66, 4, 72]} />
        <meshStandardMaterial color="#5d6970" metalness={0.65} roughness={0.45} />
      </mesh>
      <instancedMesh ref={place} args={[undefined, undefined, BARS]}>
        <boxGeometry args={[0.32, 0.32, 4.76]} />
        <meshStandardMaterial metalness={0.25} roughness={0.35} />
      </instancedMesh>
      {[2, -2.3].map(z => <mesh key={z} geometry={endRing} position-z={z} castShadow>
        <meshStandardMaterial color={colors.rotor} metalness={0.8} roughness={0.28} />
      </mesh>)}
      <mesh rotation-x={Math.PI / 2} position-z={0.5} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 15.8, 32]} />
        <meshStandardMaterial color="#c9d0d4" metalness={0.95} roughness={0.2} />
      </mesh>
    </Part>
    <Part id="worm">
      <mesh rotation-x={Math.PI / 2} position-z={-5.6} castShadow>
        <cylinderGeometry args={[0.46, 0.46, 3.8, 40]} />
        <meshStandardMaterial color={colors.worm} metalness={0.15} roughness={0.35} />
      </mesh>
      <mesh geometry={thread} castShadow>
        <meshStandardMaterial color={colors.worm} metalness={0.15} roughness={0.3} />
      </mesh>
    </Part>
  </group>;
}

/** One half of the can: side wall plus a slotted end plate with a bearing boss. */
export function HousingHalf({ side }: { side: 1 | -1 }) {
  const plate = useMemo(() => disc(5.1,
    [circle(0.36), ...[0, 1, 2, 3, 4].map(k => slot(k * 2 * Math.PI / 5 + 0.3, 3.1, 3.8, 0.3))], 0.22), []);
  const wall = useMemo(() => turned([[5.62, 0], [5.62, 2.7], [5.52, 3.02], [5.3, 3.2], [5.05, 3.22]]), []);
  const boss = useMemo(() => turned([[2, 3.2], [1.9, 3.36], [1.35, 3.42], [1.2, 3.75], [0.75, 3.9], [0.36, 3.9]]), []);
  const bracket = side < 0 && <mesh position={[0, -6, -1]} castShadow>
    <cylinderGeometry args={[0.9, 0.6, 1.2, 32]} />
    <meshStandardMaterial color={colors.housing} metalness={0.3} roughness={0.5} />
  </mesh>;
  return <Part id="housing">
    <group rotation-y={side < 0 ? Math.PI : 0}>
      {[wall, boss].map((geometry, i) => <mesh key={i} geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={colors.housing} metalness={0.35} roughness={0.48} side={2} />
      </mesh>)}
      <mesh geometry={plate} position-z={3} castShadow receiveShadow>
        <meshStandardMaterial color={colors.housing} metalness={0.35} roughness={0.48} />
      </mesh>
    </group>
    {bracket}
  </Part>;
}

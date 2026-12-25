import { useMemo, useRef } from 'react';
import { Object3D, type Group, type InstancedMesh } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { linkage, speeds } from '../model';
import { blade, tube, turned, type Triple } from './geometry';
import { crankHeight } from './gears';
import { Part, useLive, type SceneActions } from './live';
import { colors } from './parts';

export function Blades() {
  const group = useRef<Group>(null);
  const shape = useMemo(() => blade(1.4, 13.6), []);
  const hub = useMemo(() => turned([[0, 1.9], [0.9, 1.8], [1.6, 1.3], [1.9, 0.5], [1.95, -1.4]]), []);
  useLive(({ state }) => { group.current!.rotation.z = -state.rotor; });
  return <Part id="blades"><group ref={group} position-z={6.6}>
    {[0, 1, 2].map(i => <mesh key={i} geometry={shape} rotation-z={i * 2 * Math.PI / 3} castShadow>
      <meshPhysicalMaterial color={colors.blades} roughness={0.12} clearcoat={1} transparent opacity={0.82} side={2} />
    </mesh>)}
    <mesh geometry={hub} castShadow>
      <meshPhysicalMaterial color="#2c7fbd" roughness={0.25} clearcoat={0.8} side={2} />
    </mesh>
  </group></Part>;
}

const WIRES = 72;
const profiles: Record<'front' | 'rear', readonly (readonly [number, number])[]> = {
  front: [[2.2, 10], [6, 10], [11, 9.5], [14.4, 8.4], [15.4, 6.6]],
  rear: [[3, 3.75], [7, 3.5], [11.5, 3.6], [14.6, 4.7], [15.4, 6.4]],
};

export function Grille({ side }: { side: 'front' | 'rear' }) {
  const profile = profiles[side];
  const wire = useMemo(() => tube(profile.map(([r, z]) => [r, 0, z] as Triple), 0.07, 40), [profile]);
  function place(mesh: InstancedMesh | null) {
    if (!mesh) return;
    const o = new Object3D();
    for (let i = 0; i < WIRES; i++) {
      o.rotation.z = i / WIRES * 2 * Math.PI;
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
  }
  const steel = <meshStandardMaterial color={colors.grille} metalness={0.55} roughness={0.3} />;
  const front = side === 'front';
  return <Part id="grille">
    <instancedMesh ref={place} args={[wire, undefined, WIRES]} castShadow>{steel}</instancedMesh>
    {[[15.4, front ? 6.6 : 6.35, 0.2], [front ? 9 : 9.5, front ? 9.75 : 3.5, 0.09]].map(([r, z, t]) =>
      <mesh key={r} position-z={z} castShadow><torusGeometry args={[r!, t, 12, 128]} />{steel}</mesh>)}
    <mesh rotation-x={Math.PI / 2} position-z={front ? 10 : 3.75}>
      <cylinderGeometry args={front ? [2.3, 2.5, 0.4, 64] : [3.1, 3.1, 0.2, 64, 1, true]} />
      <meshPhysicalMaterial color={front ? '#2c7fbd' : colors.grille} roughness={0.3} clearcoat={0.6} side={2} />
    </mesh>
  </Part>;
}

const STREAKS = 54;
/** Air drawn in from behind, thrown forwards. Moves with the blades, so it stops when they stop. */
export function Air() {
  const mesh = useRef<InstancedMesh>(null);
  const o = useMemo(() => new Object3D(), []);
  useLive(({ state }) => {
    const strength = Math.min(1, state.rpm / 1000);
    for (let i = 0; i < STREAKS; i++) {
      const a = i * 2.39996;
      const travel = (i * 0.618 + state.rotor * 0.05) % 1;
      const r = 4.5 + 8.5 * Math.sqrt((i * 0.755) % 1);
      const z = -13 + 46 * travel;
      // Air leaves with a slight twist in the direction the blades turn.
      const twist = a - Math.max(0, z - 6) * 0.012;
      o.position.set(r * Math.cos(twist), r * Math.sin(twist), z);
      o.rotation.set(Math.PI / 2, 0, 0);
      const size = strength * Math.sin(Math.PI * travel);
      o.scale.set(size, (0.5 + 0.5 * strength) * size + 1e-4, size);
      o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  return <Part id="air"><instancedMesh ref={mesh} args={[undefined, undefined, STREAKS]} frustumCulled={false}>
    <capsuleGeometry args={[0.16, 4.5, 4, 8]} />
    <meshBasicMaterial color={colors.air} transparent opacity={0.8} toneMapped={false} />
  </instancedMesh></Part>;
}

const buttons = ['#5d6970', '#f2f5f6', '#f2f5f6', '#f2f5f6'];

export function Stand({ pickSpeed }: Pick<SceneActions, 'pickSpeed'>) {
  const base = useMemo(() => turned([[0, 2.5], [5, 2.45], [8.4, 2], [9.7, 1.2], [10, 0.4], [9.8, 0], [0, 0]])
    .rotateX(-Math.PI / 2), []);
  const column = useMemo(() => turned([[1.5, 0], [1.25, 1.5], [1.1, 4], [1.1, 14], [1.4, 15.2], [1.4, 16], [0.45, 16]], 48)
    .rotateX(-Math.PI / 2), []);
  const console = useMemo(() => new RoundedBoxGeometry(8.6, 1.7, 3.4, 5, 0.5), []);
  const keys = useRef<Group>(null);
  useLive(({ state }) => keys.current!.children.forEach((key, i) => {
    key.position.y = speeds[i] === state.parameters.speed ? 0.92 : 1.2;
  }));
  const plastic = <meshPhysicalMaterial color={colors.stand} roughness={0.35} clearcoat={0.5} side={2} />;
  return <>
    <Part id="stand">
      <mesh geometry={base} position={[0, -25.5, 1]} castShadow receiveShadow>{plastic}</mesh>
      <mesh geometry={column} position={[0, -23.4, -1]} castShadow receiveShadow>{plastic}</mesh>
      <mesh geometry={console} position={[0, -23, 6]} rotation-x={0.22} castShadow receiveShadow>{plastic}</mesh>
      <mesh position={[linkage.rocker / 2, crankHeight - 0.75, -1]} castShadow>
        <boxGeometry args={[linkage.rocker, 0.4, 1]} />{plastic}
      </mesh>
      <mesh position={[linkage.rocker, crankHeight - 0.35, -1]} castShadow>
        <cylinderGeometry args={[0.26, 0.45, 1.1, 24]} />
        <meshStandardMaterial color="#8f9aa1" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -6.9, -1]}>
        <cylinderGeometry args={[0.42, 0.42, 2, 24]} />
        <meshStandardMaterial color="#8f9aa1" metalness={0.8} roughness={0.3} />
      </mesh>
    </Part>
    <Part id="switch"><group position={[0, -23, 6]} rotation-x={0.22}>
      <group ref={keys}>{speeds.map((speed, i) =>
        <mesh key={speed} position={[(i - 1.5) * 1.8, 1.2, 0]} castShadow
          onClick={event => { if (event.delta < 5) { event.stopPropagation(); pickSpeed(speed); } }}>
          <boxGeometry args={[1.35, 0.9, 1.5]} />
          <meshStandardMaterial color={buttons[i]} roughness={0.4} />
        </mesh>)}</group>
      <mesh position-y={-0.1}>
        <boxGeometry args={[7, 0.7, 1.6]} />
        <meshStandardMaterial color={colors.switch} roughness={0.45} />
      </mesh>
    </group></Part>
  </>;
}

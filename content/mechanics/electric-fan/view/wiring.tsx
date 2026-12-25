import { useMemo, useRef } from 'react';
import { Object3D, Vector3, type InstancedMesh } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TubeGeometry } from 'three';
import { curveOf, type Triple } from './geometry';
import { Part, useLive } from './live';
import { colors, type PartId } from './parts';

type Branch = 'main' | 'auxiliary' | 'line';
const live = '#c2453b';
const neutral = '#3b6fc4';
const SPACING = 1.9;
/** Farthest distance a drawn charge moves from its rest position. */
const SWING = 1.5;

function Wire({ points, color, branch, part = 'wires' }: {
  points: readonly Triple[]; color: string; branch: Branch; part?: PartId;
}) {
  const { curve, length, geometry } = useMemo(() => {
    const curve = curveOf(points);
    const length = curve.getLength();
    return { curve, length, geometry: new TubeGeometry(curve, Math.ceil(length * 5), 0.17, 8) };
  }, [points]);
  const count = Math.floor(length / SPACING);
  const charges = useRef<InstancedMesh>(null);
  const o = useMemo(() => new Object3D(), []);
  const at = useMemo(() => new Vector3(), []);
  useLive(({ state: { voltage, phase, parameters: { capacitor } } }) => {
    // Displacement is the time integral of each branch current.
    const main = voltage * Math.sin(phase);
    const auxiliary = capacitor ? voltage * Math.cos(phase) : 0;
    const shift = SWING * { main, auxiliary, line: main + auxiliary }[branch];
    for (let i = 0; i < count; i++) {
      const s = (((i + 0.5) * length / count + shift) % length + length) % length;
      curve.getPointAt(s / length, at);
      o.position.copy(at);
      // Shrink at the ends, where a charge passes into the next piece of wire.
      o.scale.setScalar(Math.min(1, 0.2 + 2 * Math.min(s, length - s)));
      o.updateMatrix();
      charges.current!.setMatrixAt(i, o.matrix);
    }
    charges.current!.instanceMatrix.needsUpdate = true;
  });
  return <Part id={part}>
    <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} roughness={0.5} /></mesh>
    <instancedMesh ref={charges} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[0.29, 16, 12]} />
      <meshBasicMaterial color="#ffe45c" toneMapped={false} />
    </instancedMesh>
  </Part>;
}

const PLUG: Triple = [-13.5, -24.6, -7];
const FLOOR = -25.2;
const lineIn: Triple[] = [[-12.4, -24.4, -6.6], [-10.5, -24.9, -5.4], [-7, FLOOR + 0.5, -2.5], [-5, -24.4, 2], [-3, -23.5, 5.6]];
const lineOut: Triple[] = [[-3, -23.5, 5.6], [-0.5, -24.2, 5], [1.5, -24.4, 3]];
const toMain: Triple[] = [[1.5, -24.4, 3], [0.9, -24, 0.8], [0.35, -22, -0.8], [0.3, -14, -1], [0.3, -7.2, -1]];
const toCapacitor: Triple[] = [[1.5, -24.4, 3], [2.6, -24.3, 2.6], [3.4, -24.1, 2]];
const fromCapacitor: Triple[] = [[5, -24.1, -0.2], [3.4, -24.2, -1.6], [0.9, -23.4, -1.6], [0, -21.5, -1.35], [0, -14, -1.4], [0, -7.2, -1.35]];
const back: Triple[] = [[-0.3, -7.2, -1], [-0.3, -14, -1], [-0.35, -22, -0.8], [-2.5, -24.3, 0], [-6.6, FLOOR + 0.4, -3.6],
  [-10.3, -25.1, -6.2], [-12.4, -24.8, -7.3]];

/** Once around the front of the stator, past every coil. */
function ring(radius: number, z: number, start: Triple, end: Triple): Triple[] {
  const round = Array.from({ length: 25 }, (_, i) => {
    const a = -Math.PI / 2 + 0.16 + i / 24 * (2 * Math.PI - 0.32);
    return [radius * Math.cos(a), radius * Math.sin(a), z] as const;
  });
  return [start, [start[0], -5.45, 0.4], ...round, [end[0], -5.45, 0.6], end];
}
const mainRing = ring(4.75, 2.85, [0.3, -7.2, -1], [-0.3, -7.2, -1]);
const auxiliaryRing = ring(4.2, 3, [0, -7.2, -1.35], [-0.3, -7.2, -1]);

/** Mains cable, switch leads and the capacitor in the base. */
export function BaseWiring() {
  const can = useMemo(() => new RoundedBoxGeometry(3.6, 1.5, 1.5, 4, 0.3), []);
  return <>
    <Wire points={lineIn} color={live} branch="line" />
    <Wire points={lineOut} color={live} branch="line" />
    <Wire points={toMain} color={colors.main} branch="main" />
    <Wire points={toCapacitor} color={colors.auxiliary} branch="auxiliary" />
    <Wire points={fromCapacitor} color={colors.auxiliary} branch="auxiliary" />
    <Wire points={back} color={neutral} branch="line" />
    <Part id="wires"><group position={PLUG} rotation-y={0.45}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.75, 1.4, 6, 20]} />
        <meshStandardMaterial color="#39434a" roughness={0.5} />
      </mesh>
      {[-0.4, 0.4].map(z => <mesh key={z} position={[-2.1, 0, z]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1.7, 16]} />
        <meshStandardMaterial color="#d8b45a" metalness={0.9} roughness={0.25} />
      </mesh>)}
    </group></Part>
    <Part id="capacitor"><mesh geometry={can} position={[4.3, -24.1, 0.9]} rotation-y={0.9} castShadow>
      <meshStandardMaterial color={colors.capacitor} roughness={0.35} />
    </mesh></Part>
  </>;
}

export function MotorWiring() {
  return <>
    <Wire points={mainRing} color={colors.main} branch="main" />
    <Wire points={auxiliaryRing} color={colors.auxiliary} branch="auxiliary" />
  </>;
}

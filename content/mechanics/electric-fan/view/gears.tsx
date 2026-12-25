import { useMemo, useRef } from 'react';
import { ExtrudeGeometry, Shape, type Group } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { teeth } from '../model';
import { circle, gear, turned } from './geometry';
import { Part, useLive, type SceneActions } from './live';
import { wormPitch } from './motor';
import { colors } from './parts';

/** Head-frame layout: the wheel touches the worm on its left, the big gear sits behind and below. */
const wheel = { x: -2.95, y: 0, z: -9 * wormPitch };
const big = { x: 0, y: -2.7, z: wheel.z - 2.7 };
const toBig = Math.atan2(wheel.z - big.z, big.x - wheel.x);
/** Places a gap of the big gear where a pinion tooth points at it. */
const bigPhase = toBig * (1 + teeth.pinion / teeth.gear) + Math.PI - Math.PI / teeth.gear;
export const crankHeight = -6.75;

function Wheel() {
  const group = useRef<Group>(null);
  const rim = useMemo(() => gear(teeth.wheel, 2.4, 0.9, 1.85), []);
  const web = useMemo(() => new ExtrudeGeometry(ringShape(1.9, 0.72), { depth: 0.24, bevelEnabled: false })
    .rotateX(-Math.PI / 2).translate(0, -0.2, 0), []);
  // Four notches around the bore receive the clutch dogs.
  const hub = useMemo(() => {
    const shape = new Shape().absarc(0, 0, 0.98, 0, 2 * Math.PI);
    const bore = new Shape();
    for (let i = 0; i < 16; i++) {
      const a = (i - 0.5) * Math.PI / 8;
      const b = (i + 0.5) * Math.PI / 8;
      const r = i % 4 ? 0.52 : 0.78;
      if (i) bore.lineTo(r * Math.cos(a), r * Math.sin(a));
      else bore.moveTo(r * Math.cos(a), r * Math.sin(a));
      bore.lineTo(r * Math.cos(b), r * Math.sin(b));
    }
    bore.closePath();
    shape.holes.push(bore);
    return new ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false, curveSegments: 48 })
      .rotateX(-Math.PI / 2).translate(0, -0.45, 0);
  }, []);
  useLive(({ state }) => { group.current!.rotation.y = -state.wheelAngle; });
  const paint = <meshStandardMaterial color={colors.wheel} roughness={0.6} />;
  return <Part id="wheel"><group ref={group} position={[wheel.x, wheel.y, wheel.z]}>
    {[rim, web, hub].map((geometry, i) =>
      <mesh key={i} geometry={geometry} castShadow receiveShadow>{paint}</mesh>)}
    {[0, 1, 2, 3, 4, 5].map(i => <group key={i} rotation-y={i * Math.PI / 3 + 0.3}>
      <mesh position={[1.42, 0.12, 0]} castShadow><boxGeometry args={[0.95, 0.42, 0.13]} />{paint}</mesh>
    </group>)}
  </group></Part>;
}

function ringShape(outer: number, inner: number) {
  const shape = new Shape().absarc(0, 0, outer, 0, 2 * Math.PI);
  shape.holes.push(circle(inner));
  return shape;
}

/** Spindle with dogs, pinion and the knob the user pushes. */
function Clutch({ toggleSwing }: Pick<SceneActions, 'toggleSwing'>) {
  const spindle = useRef<Group>(null);
  const lift = useRef<Group>(null);
  const pinion = useMemo(() => gear(teeth.pinion, 1, 1.9, 0.3), []);
  const knob = useMemo(() => turned([[0, 9.2], [0.75, 9.15], [1, 8.9], [1.05, 7.3], [0.9, 7], [0.34, 6.95],
    [0.34, 1]], 48).rotateX(-Math.PI / 2), []);
  useLive(({ state, clutchLift }) => {
    spindle.current!.rotation.y = -state.clutchAngle;
    lift.current!.position.y = clutchLift;
  });
  const paint = <meshStandardMaterial color={colors.clutch} roughness={0.6} />;
  return <group position={[wheel.x, wheel.y, wheel.z]}><group ref={lift}>
    <Part id="clutch">
      <group ref={spindle}>
        <mesh position-y={-1.45} castShadow><cylinderGeometry args={[0.4, 0.4, 5, 32]} />{paint}</mesh>
        <mesh position-y={0.62} castShadow><cylinderGeometry args={[0.72, 0.72, 0.32, 40]} />{paint}</mesh>
        {[0, 1, 2, 3].map(i => <group key={i} rotation-y={i * Math.PI / 2}>
          <mesh position={[0.52, 0.25, 0]}><boxGeometry args={[0.4, 0.6, 0.24]} />{paint}</mesh>
        </group>)}
        <mesh geometry={pinion} position-y={big.y - 0.1} castShadow>{paint}</mesh>
      </group>
      <mesh geometry={knob} castShadow
        onClick={event => { if (event.delta < 5) { event.stopPropagation(); toggleSwing(); } }}>
        <meshStandardMaterial color="#d9d3b4" roughness={0.4} />
      </mesh>
    </Part>
  </group></group>;
}

function BigGear() {
  const group = useRef<Group>(null);
  const crank = useRef<Group>(null);
  const rim = useMemo(() => gear(teeth.gear, 3, 0.8, 0.3), []);
  useLive(({ state }) => {
    group.current!.rotation.y = state.crankAngle + bigPhase;
    crank.current!.rotation.y = state.crankAngle;
  });
  const paint = <meshStandardMaterial color={colors.gear} roughness={0.6} />;
  return <group position={[big.x, big.y, big.z]}>
    <Part id="gear"><group ref={group}>
      <mesh geometry={rim} castShadow receiveShadow>{paint}</mesh>
      {[0, 1, 2, 3, 4].map(i => <group key={i} rotation-y={i * 2 * Math.PI / 5}>
        <mesh position={[1.6, 0.44, 0]} castShadow><boxGeometry args={[1.9, 0.16, 0.16]} />{paint}</mesh>
      </group>)}
      <mesh position-y={0.3} castShadow><cylinderGeometry args={[0.7, 0.7, 0.8, 40]} />{paint}</mesh>
      <mesh position-y={-1.9} castShadow><cylinderGeometry args={[0.85, 0.75, 3.2, 40]} />{paint}</mesh>
    </group></Part>
    <Part id="link"><group ref={crank} position-y={crankHeight - big.y + 0.5}>
      <mesh castShadow><cylinderGeometry args={[1.05, 1.05, 0.5, 40]} /><LinkPaint /></mesh>
      <mesh position-z={0.8} castShadow><boxGeometry args={[1.1, 0.5, 1.6]} /><LinkPaint /></mesh>
      <mesh position-z={1.6} castShadow><cylinderGeometry args={[0.55, 0.55, 0.5, 32]} /><LinkPaint /></mesh>
      <mesh position={[0, -0.4, 1.6]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 1, 24]} />
        <meshStandardMaterial color="#8f9aa1" metalness={0.8} roughness={0.3} />
      </mesh>
    </group></Part>
  </group>;
}

const LinkPaint = () => <meshStandardMaterial color={colors.link} roughness={0.4} />;

export function Gears(actions: Pick<SceneActions, 'toggleSwing'>) {
  return <><Wheel /><Clutch {...actions} /><BigGear /></>;
}

/** Rigid bar from the crank pin to the anchor on the neck. Lives in the pivot's frame. */
export function Link({ length }: { length: number }) {
  const group = useRef<Group>(null);
  const bar = useMemo(() => new RoundedBoxGeometry(length, 0.36, 0.7, 4, 0.15), [length]);
  useLive(({ state: { pin, anchor } }) => {
    group.current!.position.set((pin.x + anchor.x) / 2, crankHeight - 0.05, (pin.z + anchor.z) / 2);
    group.current!.rotation.y = Math.atan2(pin.z - anchor.z, anchor.x - pin.x);
  });
  return <Part id="link"><group ref={group}>
    <mesh geometry={bar} castShadow><LinkPaint /></mesh>
    {[-1, 1].map(side => <mesh key={side} position-x={side * length / 2} castShadow>
      <cylinderGeometry args={[0.6, 0.6, 0.42, 32]} /><LinkPaint />
    </mesh>)}
  </group></Part>;
}

/** Plastic shell over the motor and gears. */
export function RearCover() {
  const shell = useMemo(() => turned([[5.95, 1.2], [6.05, 0.9], [6.05, -6], [5.9, -8.2], [5.3, -10.2], [4.2, -11.7],
    [2.6, -12.6], [0, -12.9]]), []);
  return <Part id="cover"><mesh geometry={shell} castShadow receiveShadow>
    <meshPhysicalMaterial color={colors.cover} roughness={0.35} clearcoat={0.5} side={2} />
  </mesh></Part>;
}

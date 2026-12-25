import { memo, useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PMREMGenerator, type Group, type Material, type Mesh, type Object3D } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { linkage, type FanState } from '../model';
import { Air, Blades, Grille, Stand } from './body';
import { CameraRig, type OrbitControl } from './camera';
import { Gears, Link, RearCover } from './gears';
import { LiveContext, useLive, type Live, type SceneActions } from './live';
import { Field, HousingHalf, Rotor, Stator } from './motor';
import { opacity, views, type Focus, type PartId } from './parts';
import { BaseWiring, MotorWiring } from './wiring';

/** Slides its contents along the motor axis when the fan is taken apart. */
function Slot({ z, children }: { z: number; children: ReactNode }) {
  const group = useRef<Group>(null);
  useLive(({ explode }) => { group.current!.position.z = z * explode; });
  return <group ref={group}>{children}</group>;
}

const PIVOT_Z = -1;

const Fan = memo(function Fan(actions: SceneActions) {
  const head = useRef<Group>(null);
  // Close-ups of the motor hold the head still so the camera keeps its angle.
  useLive(({ state, facing }) => { head.current!.rotation.y = state.headAngle * (1 - facing); });
  return <>
    <Stand {...actions} />
    <BaseWiring />
    <group ref={head} position-z={PIVOT_Z}>
      <Slot z={-14}><Link length={linkage.coupler} /></Slot>
      <group position-z={-PIVOT_Z}>
        <Slot z={27}><Grille side="front" /></Slot>
        <Slot z={21}><Blades /></Slot>
        <Slot z={17}><Grille side="rear" /></Slot>
        <Slot z={11}><HousingHalf side={1} /></Slot>
        <Slot z={3}><Rotor /></Slot>
        <Slot z={-3}><Stator /><MotorWiring /></Slot>
        <Field />
        <Slot z={-9}><HousingHalf side={-1} /></Slot>
        <Slot z={-14}><Gears {...actions} /></Slot>
        <Slot z={-27}><RearCover /></Slot>
        <Air />
      </group>
    </group>
  </>;
});

function partOf(object: Object3D | null): PartId | undefined {
  for (let o = object; o; o = o.parent) if (o.userData.part) return o.userData.part as PartId;
}

type LookProps = {
  focus: Focus; picked: PartId | null;
  /** Fade everything except the picked part. */
  solo: boolean;
  onPick: (part: PartId | null) => void; children: ReactNode };

/** Fades parts in and out, and turns clicks into part selections. */
function Look({ focus, picked, solo, onPick, children }: LookProps) {
  const root = useRef<Group>(null);
  const levels = useRef<Partial<Record<PartId, number>>>({});
  const meshes = useRef<{ mesh: Mesh; material: Material; base: number; solid: boolean; part: PartId }[]>([]);
  const invalidate = useThree(s => s.invalidate);

  useLayoutEffect(() => {
    root.current!.traverse(o => {
      const mesh = o as Mesh;
      const part = partOf(o);
      if (!mesh.isMesh || !part) return;
      const material = mesh.material as Material;
      meshes.current.push({ mesh, material, base: material.opacity, solid: !material.transparent, part });
    });
    return () => { meshes.current = []; };
  }, []);
  useEffect(() => invalidate(), [focus, picked, solo, invalidate]);

  useFrame((_, delta) => {
    let moving = false;
    const k = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    const next: typeof levels.current = {};
    for (const { mesh, material, base, solid, part } of meshes.current) {
      if (next[part] === undefined) {
        const target = opacity(part, focus, solo ? picked : null);
        const from = levels.current[part] ?? target;
        const close = Math.abs(target - from) < 0.01;
        next[part] = close ? target : from + (target - from) * k;
        moving ||= !close;
      }
      const level = next[part]! * ((mesh.userData.gain as number | undefined) ?? 1);
      const transparent = !solid || level < 1;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
      material.opacity = base * level;
      material.depthWrite = level > 0.5;
      mesh.visible = level > 0.01;
      mesh.castShadow = level > 0.5 && !['air', 'field', 'wires'].includes(part);
    }
    levels.current = next;
    if (moving) invalidate();
  });

  return <group ref={root} onClick={event => {
    event.stopPropagation();
    if (event.delta >= 5) return;
    const hit = event.intersections.map(i => partOf(i.object))
      .find(part => part && part !== 'air' && (levels.current[part] ?? 0) > 0.3);
    if (hit) onPick(solo && hit === picked ? null : hit);
  }}>{children}</group>;
}

/** Feeds new snapshots to the frame callbacks and eases the view-only motions. */
function Driver({ live, state, focus }: { live: RefObject<Live>; state: FanState; focus: Focus }) {
  const invalidate = useThree(s => s.invalidate);
  useLayoutEffect(() => { live.current.state = state; invalidate(); }, [live, state, invalidate]);
  useFrame((_, delta) => {
    const k = 1 - Math.exp(-5 * Math.min(delta, 0.05));
    const l = live.current;
    const goals = { explode: views[focus].explode ? 1 : 0, facing: views[focus].facing ? 1 : 0,
      clutchLift: l.state.parameters.oscillate ? 0 : 0.7 };
    for (const key of ['explode', 'facing', 'clutchLift'] as const) {
      const rest = goals[key] - l[key];
      if (Math.abs(rest) < 1e-3) l[key] = goals[key];
      else { l[key] += rest * k; invalidate(); }
    }
  });
  return null;
}

function Studio({ lost }: { lost: () => void }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.38;
    invalidate();
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      scene.environment = null;
      target.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate, lost]);
  return <>
    <directionalLight position={[22, 42, 38]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.001} shadow-normalBias={0.18}>
      <orthographicCamera attach="shadow-camera" args={[-42, 42, 34, -34, 1, 130]} />
    </directionalLight>
    <directionalLight position={[-30, 18, -34]} intensity={0.8} />
    <mesh rotation-x={-Math.PI / 2} position-y={-25.55} receiveShadow>
      <planeGeometry args={[260, 260]} />
      <shadowMaterial opacity={0.22} />
    </mesh>
  </>;
}

export type SceneProps = SceneActions & {
  state: FanState; focus: Focus; picked: PartId | null; solo: boolean; onPick: LookProps['onPick'];
  control: RefObject<OrbitControl | null>; label: string; lost: () => void;
};

export function Scene({ state, focus, picked, solo, onPick, control, label, lost, pickSpeed, toggleSwing }: SceneProps) {
  const live = useRef<Live>({ state, explode: 0, facing: 0, clutchLift: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  return <div role="img" aria-label={label}
    className="aspect-[4/3] cursor-grab touch-pan-y overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_35%,#f4f6f7,#aeb8be)] active:cursor-grabbing"
    onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY }; }}
    onPointerUp={() => { drag.current = null; }}
    onPointerCancel={() => { drag.current = null; }}
    onPointerLeave={() => { drag.current = null; }}
    onPointerMove={e => {
      if (!drag.current) return;
      control.current?.turn((drag.current.x - e.clientX) / 140, (e.clientY - drag.current.y) / 140);
      drag.current = { x: e.clientX, y: e.clientY };
    }}>
    <Canvas frameloop="demand" shadows="percentage" dpr={[1, 2]} camera={{ fov: 28, near: 1, far: 400 }}
      style={{ touchAction: 'pan-y' }}>
      <LiveContext value={live}>
        <Studio lost={lost} />
        <Driver live={live} state={state} focus={focus} />
        <CameraRig focus={focus} control={control} />
        <Look focus={focus} picked={picked} solo={solo} onPick={onPick}>
          <Fan pickSpeed={pickSpeed} toggleSwing={toggleSwing} />
        </Look>
      </LiveContext>
    </Canvas>
  </div>;
}

import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { Pose } from '@htw/simulation-engine/models/piston';

export const colors = ['#e88528', '#2288bd', '#15967e'] as const;

function Mechanism({ pose, lost }: { pose: Pose; lost: () => void }) {
  const canvas = useThree(s => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [canvas, lost]);
  const { pinX, pinY, x, parameters: { radius, length } } = pose;
  return <>
    <ambientLight intensity={1.3} />
    <directionalLight position={[50, 120, 170]} intensity={2.2} />
    <group position={[-length / 2, 0, 0]}>
      {[-16, 16].map(y => <mesh key={y} position={[length, y, -6]}>
        <boxGeometry args={[2 * radius + 36, 3, 16]} />
        <meshStandardMaterial color="#8495a4" />
      </mesh>)}
      <mesh position={[0, 0, -10]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius + 4, radius + 4, 6, 64]} />
        <meshStandardMaterial color="#526778" />
      </mesh>
      <mesh position={[pinX / 2, pinY / 2, -3]} rotation={[0, 0, Math.atan2(pinY, pinX)]}>
        <boxGeometry args={[radius, 9, 6]} />
        <meshStandardMaterial color={colors[0]} />
      </mesh>
      <mesh position={[x, 0, -5]}>
        <boxGeometry args={[22, 26, 16]} />
        <meshStandardMaterial color={colors[2]} />
      </mesh>
      <mesh position={[(pinX + x) / 2, pinY / 2, 6]} rotation={[0, 0, Math.atan2(-pinY, x - pinX)]}>
        <boxGeometry args={[length, 6, 5]} />
        <meshStandardMaterial color={colors[1]} />
      </mesh>
      {[[0, 0], [pinX, pinY], [x, 0]].map(([a, b], i) =>
        <mesh key={i} position={[a!, b!, i ? 5 : -2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[4, 4, 12, 32]} />
          <meshStandardMaterial color="#dce5ea" metalness={0.3} />
        </mesh>)}
    </group>
  </>;
}

const initial = { yaw: -0.25, pitch: 0.28, zoom: 1 };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function Scene({ pose, vi, lost, label }: {
  pose: Pose; vi: boolean; lost: () => void; label: string;
}) {
  const [camera, setCamera] = useState(initial);
  const drag = useRef<{ x: number; y: number } | null>(null);
  function orbit(dx: number, dy: number, zoom = 1) {
    setCamera(c => ({ yaw: c.yaw + dx, pitch: clamp(c.pitch + dy, -1.5, 1.5),
      zoom: clamp(c.zoom * zoom, 0.6, 3) }));
  }
  const actions = [
    [vi ? 'Xoay trái' : 'Orbit left', () => orbit(-0.2, 0)],
    [vi ? 'Xoay phải' : 'Orbit right', () => orbit(0.2, 0)],
    [vi ? 'Nhìn từ trên' : 'Tilt up', () => orbit(0, 0.2)],
    [vi ? 'Nhìn từ dưới' : 'Tilt down', () => orbit(0, -0.2)],
    [vi ? 'Phóng to' : 'Zoom in', () => orbit(0, 0, 1.2)],
    [vi ? 'Thu nhỏ' : 'Zoom out', () => orbit(0, 0, 1 / 1.2)],
    [vi ? 'Góc ban đầu' : 'Reset view', () => setCamera(initial)],
  ] as const;
  return <>
    <div className="aspect-[2/1] touch-none" role="img" aria-label={label}
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerMove={e => {
        if (!drag.current) return;
        orbit((e.clientX - drag.current.x) / 100, (e.clientY - drag.current.y) / 100);
        drag.current = { x: e.clientX, y: e.clientY };
      }}>
      <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0, 0, 285], fov: 28 }}>
        <group rotation={[camera.pitch, camera.yaw, 0]} scale={camera.zoom}>
          <Mechanism pose={pose} lost={lost} />
        </group>
      </Canvas>
    </div>
    <div className="flex flex-wrap gap-2">
      {actions.map(([name, run]) => <button type="button" key={name} onClick={run}
        className="rounded-lg bg-[var(--tint)] p-2 text-[var(--accent)]">{name}</button>)}
    </div>
  </>;
}

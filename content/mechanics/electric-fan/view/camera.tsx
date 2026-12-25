import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { views, type Focus } from './parts';

export type Orbit = { center: Vector3; yaw: number; pitch: number; distance: number };
export type OrbitControl = { turn: (yaw: number, pitch: number) => void; zoom: (factor: number) => void; reset: () => void };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const orbitOf = (focus: Focus): Orbit => {
  const { center, ...angles } = views[focus].camera;
  return { center: new Vector3(...center), ...angles };
};

/** Glides towards the requested orbit, then lets the demand-driven canvas go idle. */
export function CameraRig({ focus, control }: { focus: Focus; control: RefObject<OrbitControl | null> }) {
  const invalidate = useThree(s => s.invalidate);
  const goal = useRef(orbitOf(focus));
  const now = useRef(orbitOf(focus));
  const offset = useRef(new Vector3());

  useEffect(() => {
    const reset = () => { goal.current = orbitOf(focus); invalidate(); };
    reset();
    control.current = {
      turn(yaw, pitch) {
        goal.current.yaw += yaw;
        goal.current.pitch = clamp(goal.current.pitch + pitch, -0.35, 1.45);
        invalidate();
      },
      zoom(factor) {
        const { distance } = views[focus].camera;
        goal.current.distance = clamp(goal.current.distance * factor, distance * 0.35, distance * 1.6);
        invalidate();
      },
      reset,
    };
  }, [focus, control, invalidate]);

  useFrame(({ camera }, delta) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const k = still ? 1 : 1 - Math.exp(-6 * Math.min(delta, 0.05));
    const a = now.current;
    const b = goal.current;
    a.center.lerp(b.center, k);
    a.yaw += (b.yaw - a.yaw) * k;
    a.pitch += (b.pitch - a.pitch) * k;
    a.distance += (b.distance - a.distance) * k;
    offset.current.setFromSphericalCoords(a.distance, Math.PI / 2 - a.pitch, a.yaw);
    camera.position.copy(a.center).add(offset.current);
    camera.lookAt(a.center);
    if (Math.abs(a.yaw - b.yaw) + Math.abs(a.pitch - b.pitch) > 1e-3
      || Math.abs(a.distance - b.distance) + a.center.distanceTo(b.center) > 1e-2) invalidate();
  });
  return null;
}

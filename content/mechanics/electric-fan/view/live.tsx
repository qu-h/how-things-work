import { createContext, useContext, type ReactNode, type RefObject } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import type { FanState, Speed } from '../model';
import type { PartId } from './parts';

/** Latest snapshot plus eased view values, read inside frame callbacks without re-rendering the scene. */
export type Live = { state: FanState; explode: number; facing: number; clutchLift: number };
export type SceneActions = { pickSpeed: (speed: Speed) => void; toggleSwing: () => void };

export const LiveContext = createContext<RefObject<Live> | null>(null);

export function useLive(update: (live: Live) => void) {
  const live = useContext(LiveContext)!;
  useFrame(() => update(live.current));
}

/** Everything inside belongs to one selectable part of the fan. */
export function Part({ id, children, ...props }: 
  Omit<ThreeElements['group'], 'id'> & { id: PartId; children: ReactNode }) {
  return <group {...props} userData={{ part: id }}>{children}</group>;
}

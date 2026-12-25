import type { FanState } from '../model';
import { colors } from './parts';

function Wheel({ x, y, r, angle, color }: { x: number; y: number; r: number; angle: number; color: string }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle * 180 / Math.PI})`}>
    <circle r={r} fill={color} stroke="var(--surface)" strokeDasharray="2 2" strokeWidth="2" />
    <line x2={r - 2} stroke="var(--surface)" strokeWidth="2" />
  </g>;
}

/** Seen from above, for browsers without WebGL 2. */
export function Diagram({ state, label }: { state: FanState; label: string }) {
  const { rotor, wheelAngle, crankAngle, headAngle, pin, anchor } = state;
  const reach = 62 * Math.abs(Math.cos(rotor)) + 6;
  const s = 7;
  return <svg role="img" aria-label={label} viewBox="-120 -90 240 190" width="100%">
    <g transform={`rotate(${-headAngle * 180 / Math.PI})`}>
      <path d="M-82 44Q-60 34 0 34T82 44Q60 68 0 72T-82 44Z" fill="none" stroke="var(--line)" strokeWidth="2" />
      <ellipse cy="52" rx={reach} ry="6" fill={colors.blades} />
      <rect x="-3" y="-50" width="6" height="104" fill={colors.rotor} />
      <rect x="-32" y="-14" width="64" height="40" rx="6" fill={colors.housing} />
      <Wheel x={0} y={-7.3 * s} r={21} angle={-crankAngle} color={colors.gear} />
      <Wheel x={-21} y={-34} r={17} angle={wheelAngle} color={colors.wheel} />
      <rect x="-4" y="-48" width="8" height="30" rx="2" fill={colors.worm} />
      <line x1={pin.x * s} y1={pin.z * s} x2={anchor.x * s} y2={anchor.z * s}
        stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
    </g>
    <circle r="5" fill="var(--ink)" />
  </svg>;
}

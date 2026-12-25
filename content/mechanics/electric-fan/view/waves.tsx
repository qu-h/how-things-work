import type { FanState } from '../model';
import { colors } from './parts';

const WIDTH = 360;
const HEIGHT = 34;
const steps = Array.from({ length: 73 }, (_, i) => i / 72);

/** One mains cycle of both winding currents. */
export function Waves({ state, label }: { state: FanState; label: string }) {
  const { voltage, phase, main, auxiliary, parameters: { capacitor } } = state;
  const x = (phase / (2 * Math.PI)) % 1 * WIDTH;
  const curves = [
    { color: colors.main, now: main, at: (t: number) => voltage * Math.cos(2 * Math.PI * t) },
    { color: colors.auxiliary, now: auxiliary, at: (t: number) => capacitor ? -voltage * Math.sin(2 * Math.PI * t) : 0 },
  ];
  return <svg role="img" aria-label={label} viewBox={`-6 -40 ${WIDTH + 12} 80`} width="100%">
    <line x2={WIDTH} stroke="var(--line)" />
    <line x1={x} x2={x} y1={-HEIGHT} y2={HEIGHT} stroke="var(--line)" />
    {curves.map(({ color, now, at }) => <g key={color}>
      <polyline fill="none" stroke={color} strokeWidth="2.5"
        points={steps.map(t => `${t * WIDTH},${-HEIGHT * at(t)}`).join(' ')} />
      <circle cx={x} cy={-HEIGHT * now} r="5" fill={color} />
    </g>)}
  </svg>;
}

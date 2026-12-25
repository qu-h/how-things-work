import { useEffect, type ReactNode } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';

type Inputs = { s1: boolean; s2: boolean; power: boolean };
export function useSwitchInputs({ s1, s2, power }: LessonViewProps['parameters'], set?: (p: Inputs) => void) {
  useEffect(() => {
    if (typeof s1 === 'boolean' && typeof s2 === 'boolean' && typeof power === 'boolean') {
      set?.({ s1, s2, power });
    }
  }, [s1, s2, power, set]);
}

export function controls(state: Inputs, { locale, onParametersChange }: LessonViewProps, stairs = false) {
  const vi = locale === 'vi';
  const position = (on: boolean) => stairs
    ? (vi ? (on ? 'dưới' : 'trên') : (on ? 'lower' : 'upper'))
    : (vi ? (on ? 'đóng' : 'mở') : (on ? 'closed' : 'open'));
  const toggle = (key: keyof Inputs) => onParametersChange({ [key]: !state[key] });
  const labels = {
    s1: 'S1 · ' + position(state.s1), s2: 'S2 · ' + position(state.s2),
    power: vi ? (state.power ? 'Nguồn bật' : 'Nguồn tắt') : (state.power ? 'Power on' : 'Power off'),
  };
  const buttons = <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
    {(['s1', 's2', 'power'] as const).map(key =>
      <button key={key} type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]"
        onClick={() => toggle(key)}>{labels[key]}</button>)}
  </div>;
  return { toggle, buttons, description: Object.values(labels).join(', ') };
}

export function Panel({ title, vi, description, reading, power, togglePower, children }: {
  title: string; vi: boolean; description: string; power: boolean; togglePower: () => void;
  reading: { lit: boolean; milliamps: number }; children: ReactNode;
}) {
  const { lit, milliamps } = reading;
  const status = vi ? (lit ? 'LED sáng' : 'LED tắt') : (lit ? 'LED on' : 'LED off');
  const current = Math.abs(milliamps).toLocaleString(vi ? 'vi' : 'en', { maximumFractionDigits: 2 });
  const result = status + ' · ' + current + ' mA';
  return <figure style={{ margin: 0, textAlign: 'center', flex: '1 1 310px', maxWidth: 480 }}>
    <strong>{title}</strong>
    <Stage viewBox={[0, 0, 340, 184]} title={title} description={description + ', ' + result}>
      <Wire d="M36 76V64H68 M240 64H292V76 M292 124V158H188 M140 158H36V124"
        flowSpeed={lit ? 44 : 0} flowColor="var(--accent)" strokeWidth={3} />
      <g onClick={togglePower} style={{ cursor: 'pointer' }}>
        <rect x={6} y={76} width={56} height={56} fill="transparent" />
        <Battery x={36} y={100} rotation={90} />
        <text x={59} y={105} fill="currentColor">{power ? 3 : 0} V</text>
      </g>
      <LED x={292} y={100} rotation={90} glow={lit ? 0.85 : 0} glowColor="#ef4444" />
      <Resistor x={164} y={158} />
      <text x={164} y={143} fill="currentColor" textAnchor="middle">220 Ω</text>
      {children}
    </Stage>
    <figcaption aria-live="polite">{title} · {result}</figcaption>
  </figure>;
}

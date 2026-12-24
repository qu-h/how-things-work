'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPairModel, equivalent, isPair } from '@htw/simulation-engine/models/cap-pair';
import { dt, lastStep } from '@htw/simulation-engine/models/cap-tank';
import { Battery, Capacitor, Resistor, Wire } from '../../core/circuit';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';
import { Panel } from '../cap-tank/panel';

export default function PairView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createPairModel, { dt, lastStep });
  const set = session?.setParameters;
  const reset = session?.reset;
  const pair = parameters.pair;
  useEffect(() => {
    if (isPair(pair) && set?.({ pair }).ok) reset?.();
  }, [pair, set, reset]);
  if (!session) return null;
  const vi = locale === 'vi';
  const { parameters: p, previous } = session.state;
  const series = p.pair === 'series';
  const parallel = p.pair === 'parallel';
  const name = series ? (vi ? 'Nối tiếp' : 'Series') : parallel ? (vi ? 'Song song' : 'Parallel') : (vi ? 'Một tụ' : 'One capacitor');
  const next = () => onParametersChange({ pair: parallel ? 'one' : series ? 'parallel' : 'series' });
  const voltage = (id: string) => (previous[id] ?? 0).toFixed(2).replace('.', vi ? ',' : '.') + ' V';
  const reading = 'C₁ · ' + voltage('c1') + (p.pair === 'one' ? '' : '   /   C₂ · ' + voltage('c2'));
  const hint = stepId === 'series' ? (vi ? 'Cộng hai điện áp tụ rồi so với U.' : 'Add the two capacitor voltages and compare with U.')
    : stepId === 'parallel' ? (vi ? 'So sánh điện áp hai nhánh.' : 'Compare the two branch voltages.')
    : (vi ? 'Ghi điện áp của một tụ sau 1 giây.' : 'Record the single capacitor voltage at one second.');
  return <figure className="grid gap-2 text-[var(--ink)]">
    <figcaption>{hint}</figcaption>
    <Stage viewBox={[0,0,340,174]} title={name} description={reading} style={{ maxWidth: 510, margin: 'auto' }}>
      <Battery x={46} y={91} rotation={90} />
      <Resistor x={121} y={30} />
      <Wire d="M46 67V30H97 M145 30H218 M218 152H46V115" />
      <Wire d={series ? 'M218 30V40 M218 88V94 M218 142V152' : 'M218 30V67 M218 115V152'} />
      {parallel && <Wire d="M218 30H304V67 M304 115V152H218" />}
      <g onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={190} y={32} width={136} height={118} fill="transparent" />
        <Capacitor x={218} y={series ? 64 : 91} rotation={90} />
        {p.pair !== 'one' && <Capacitor x={series ? 218 : 304} y={series ? 118 : 91} rotation={90} />}
        <g fill="currentColor" fontSize={14}>
          <text x={185} y={series ? 69 : 96}>C₁</text>
          {p.pair !== 'one' && <text x={series ? 185 : 271} y={series ? 123 : 96}>C₂</text>}
        </g>
      </g>
      <g fill="currentColor" textAnchor="middle" fontSize={14}>
        <text x={20} y={96}>5 V</text><text x={121} y={16}>1 kΩ</text>
        <text x={117} y={82}>{name}</text><text x={117} y={104}>{equivalent[p.pair]} µF</text>
      </g>
    </Stage>
    <p>{reading}</p>
    <button type="button" className="rounded-lg bg-[var(--tint)] p-3" onClick={next}>
      {vi ? 'Đổi cách mắc' : 'Change connection'}
    </button>
    <Panel session={session} vi={vi} mode="pair" />
  </figure>;
}

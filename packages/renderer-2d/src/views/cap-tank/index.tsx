'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createTankModel, dt, isTank, lastStep, pipes, tanks } from '@htw/simulation-engine/models/cap-tank';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';
import { Panel } from './panel';

export default function TankView({ locale, parameters, stepId }: LessonViewProps) {
  const session = useSimulation(createTankModel, { dt, lastStep });
  const set = session?.setParameters;
  const reset = session?.reset;
  const { tank, pipe } = parameters;
  useEffect(() => {
    const p = { tank, pipe };
    if (isTank(p) && set?.(p).ok) reset?.();
  }, [tank, pipe, set, reset]);
  if (!session) return null;
  const { parameters: p, voltage } = session.state;
  const vi = locale === 'vi';
  const width = tanks[p.tank] * 0.08;
  const height = voltage * 20;
  const supply = vi ? 'Bể nguồn' : 'Supply';
  const level = Math.round(height) + '%';
  const hint = stepId === 'tank' ? (vi ? 'Bể rộng hơn cần bao nhiêu điện tích?' : 'How much charge does a wider tank need?')
    : stepId === 'pipe' ? (vi ? 'Ống nào cho dòng ban đầu lớn nhất?' : 'Which pipe gives the largest initial current?')
    : (vi ? 'Mở van và so sánh hai mực nước.' : 'Open the tap and compare the levels.');
  return <figure className="grid gap-2 text-[var(--ink)]">
    <figcaption>{hint}</figcaption>
    <Stage viewBox={[0,0,360,174]} title={supply} description={hint + ' ' + level} style={{ maxWidth: 540, margin: 'auto' }}>
      <path d="M90 126H182" stroke="currentColor" strokeWidth={7 + 5000 / pipes[p.pipe]} />
      <path d="M90 126H182" stroke="var(--accent)" strokeWidth={4 + 5000 / pipes[p.pipe]} />
      <path d="M135 103V126 M123 103H147" stroke="currentColor" strokeWidth={4} />
      <circle cx={135} cy={126} r={9} fill="var(--surface)" stroke="currentColor" />
      <path d={session.isPlaying ? 'M128 126H142' : 'M135 119V133'} stroke="currentColor" strokeWidth={3} />
      {[[14,76,100],[182,width,height]].map(([left = 0,w = 0,h = 0]) => <g key={left}>
        <rect x={left} y={134-h} width={w} height={h} fill="var(--accent)" opacity={0.42} />
        <path d={`M${left} 26V134h${w}V26`} fill="none" stroke="currentColor" strokeWidth={3} />
      </g>)}
      <path d="M90 34H342" stroke="currentColor" strokeDasharray="4 5" />
      <g textAnchor="middle" fill="currentColor" fontSize={13}>
        <text x={52} y={18}>{supply}</text><text x={52} y={87}>5 V</text>
        <text x={182+width/2} y={86}>{level}</text>
        <text x={262} y={18}>{tanks[p.tank]} µF</text><text x={135} y={159}>{pipes[p.pipe]} Ω</text>
      </g>
    </Stage>
    <p>{vi ? 'Mực nước' : 'Level'} {level} · Q = {Math.round(tanks[p.tank] * voltage)} µC</p>
    <Panel session={session} vi={vi} mode="tank" />
  </figure>;
}

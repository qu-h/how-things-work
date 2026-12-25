'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel, values } from '../model';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Battery, Wire, Resistor } from '@htw/renderer-2d/core/circuit';
const prompts: Record<string, string[]> = {
  "start": [
    "Bật nguồn ở 10 Ω.",
    "Switch on at 10 Ω."
  ],
  "limit": [
    "Thử 30 Ω và so sánh dòng điện.",
    "Try 30 Ω and compare current."
  ],
  "stall": [
    "So sánh 90 Ω với khi tắt nguồn.",
    "Compare 90 Ω with power off."
  ]
};
const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function View({ parameters, onParametersChange: change, stepId, locale }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  useEffect(() => { set?.(parameters); }, [parameters, set]);
  
  if (!session) return null;
  const vi = locale === 'vi';
  const prompt = prompts[stepId]?.[vi ? 0 : 1];
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format;
  const { ohms, power, board, ma, volts, speed } = session.state;
  const next = () => change({ resistance: String(values[(values.indexOf(ohms) + 1) % values.length]) });
  const status = speed ? (vi ? 'Quạt quay' : 'Running') : (vi ? 'Quạt dừng' : 'Stopped');
  const reading = [fmt(ma) + ' mA', fmt(volts) + ' V', status + ' · ' + speed + '%'].join(' / ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <Stage viewBox={[0,0,340,180]} title={vi ? 'Quạt mắc nối tiếp' : 'Series fan circuit'} description={reading}>
      {board && <g fill="var(--muted)">
        <rect x="62" y="12" width="260" height="158" rx="12" fill="var(--tint)" />
        {[36,148].map(y => Array.from({length: 16}, (_, i) =>
          <circle key={y+i} cx={74+i*15} cy={y} r="4" />))}
        <text x="309" y="40">+</text><text x="309" y="152">−</text>
      </g>}
      <Wire d="M38 68V36H138 M186 36H278V67 M278 117V148H38V116" strokeWidth={3} />
      <g onClick={() => change({ power: !power })} style={{cursor:'pointer'}}>
        <Battery x={38} y={92} rotation={90} />
        <text x="10" y="78" fill="currentColor">{power ? 3 : 0} V</text>
      </g>
      <g onClick={next} style={{cursor:'pointer'}}>
        <rect x="132" y="12" width="60" height="48" fill="transparent" />
        <Resistor x={162} y={36} />
      </g>
      <circle cx="278" cy="92" r="25" fill="var(--surface)" stroke="currentColor" />
      {[0,120,240].map(a => <path key={a} transform={'rotate('+a+' 278 92)'} d="M278 92 Q257 71 280 72 Q291 75 278 92" fill={speed ? 'var(--accent)' : 'var(--muted)'} />)}
      <g textAnchor="middle" fill="currentColor">
        <text x="162" y="69">{ohms} Ω</text><text x="162" y="96">{fmt(ma)} mA</text>
        <text x="162" y="118">{vi ? 'Tốc độ' : 'Speed'} {speed}%</text>
      </g>
      <rect x="102" y="125" width="120" height="6" fill="var(--muted)" />
      <rect x="102" y="125" width={speed*1.2} height="6" fill="var(--accent)" />
    </Stage>
    <button className={button} type="button" aria-pressed={power} onClick={() => change({power: !power})}>{vi ? 'Nguồn 3 V' : '3 V supply'}</button>{' '}
    <button className={button} type="button" onClick={next}>{vi ? 'Đổi điện trở' : 'Swap resistor'}</button>
    <figcaption aria-live="polite">{vi ? 'Động cơ' : 'Motor'} · {reading}</figcaption>
  </figure>;
}

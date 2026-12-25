'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel, values } from '../model';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Wire, Resistor } from '@htw/renderer-2d/core/circuit';
const prompts: Record<string, string[]> = {
  "nearest": [
    "Tìm giá trị đơn gần 5000 Ω nhất.",
    "Find the closest single value to 5000 Ω."
  ],
  "parallel": [
    "Thử hai nhánh 10000 Ω.",
    "Try two 10000 Ω branches."
  ],
  "series": [
    "Tạo 3000 Ω bằng cách cộng hai giá trị.",
    "Make 3000 Ω by adding two values."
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
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const { a, b, series, board, target, nearest, ohms, error } = session.state;
  const next = (key: string, r: number) => change({[key]:'r'+values[(values.indexOf(r)+1)%values.length]});
  const join = series ? (vi ? 'Nối tiếp' : 'Series') : (vi ? 'Song song' : 'Parallel');
  const reading = join + ' · ' + fmt(ohms) + ' Ω';
  const part = (x: number, y: number, key: string, r: number) =>
    <g onClick={() => next(key,r)} style={{cursor:'pointer'}}>
      <rect x={x-35} y={y-30} width="70" height="50" fill="transparent" />
      <Resistor x={x} y={y} />
      <text x={x} y={y-14} textAnchor="middle" fill="currentColor">{fmt(r)} Ω</text>
    </g>;
  return <figure style={{margin:0,color:'var(--ink)'}}>
    <p>{prompt}</p>
    <Stage viewBox={[0,0,340,180]} title={vi ? 'Đo điện trở' : 'Ohmmeter'} description={reading}>
      {board && <g>
        <rect x="12" y="8" width="316" height="116" rx="12" fill="var(--tint)" />
        {(series ? [45,170,295] : [45,295]).map(x => <g key={x}>
          <path d={'M'+x+' 30v80'} stroke="var(--muted)" strokeWidth={9} />
          {[40,55,70,85,100].map(y => <circle key={y} cx={x} cy={y} r="3" fill="var(--surface)" />)}
        </g>)}
      </g>}
      <Wire d={series ? 'M120 150H45V70H86 M134 70H206 M254 70H295V150H220'
        : 'M120 150H45V40H146 M194 40H295V150H220 M45 100H146 M194 100H295'} />
      {part(series?110:170,series?70:40,'left',a)}
      {part(series?230:170,series?70:100,'right',b)}
      <rect x="120" y="132" width="100" height="36" rx="6" fill="var(--tint)" stroke="currentColor" />
      <text x="170" y="155" textAnchor="middle" fill="currentColor">{fmt(ohms)} Ω</text>
    </Stage>
    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
      <button type="button" className={button} onClick={() => next('left',a)}>R1 · {fmt(a)} Ω ↻</button>
      <button type="button" className={button} onClick={() => next('right',b)}>R2 · {fmt(b)} Ω ↻</button>
      <button type="button" className={button} onClick={() => change({join:series?'parallel':'series'})}>{join} ↻</button>
    </div>
    <figcaption aria-live="polite">
      <strong>{reading}</strong>
      {target > 0 && <p>{vi ? 'Mục tiêu' : 'Target'} {fmt(target)} Ω · {vi ? 'Gần nhất với một điện trở' : 'Closest single part'} {fmt(nearest)} Ω
        <br />{error === 0 ? (vi ? 'Đã đạt mục tiêu' : 'Target matched') : (vi ? 'Độ lệch ' : 'Error ') + fmt(error) + ' Ω'}</p>}
    </figcaption>
  </figure>;
}

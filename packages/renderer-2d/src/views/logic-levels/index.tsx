'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createLogicLevelsModel } from '@htw/simulation-engine/models/logic-levels';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';
import { Wire } from '../../core/circuit';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function LogicLevelsView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createLogicLevelsModel);
  const vi = locale === 'vi';
  const { vin } = parameters;
  const set = session?.setParameters;
  useEffect(() => {
    if (typeof vin === 'number') set?.({ vin });
  }, [vin, set]);
  if (!session) return null;
  const s = session.state;
  const status = s.level === '?' ? (vi ? 'Không xác định' : 'Indeterminate')
    : s.level === '1' ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const voltage = s.volts.toLocaleString(locale, { minimumFractionDigits: 2 }) + ' V';
  const x = 30 + 3*s.vin;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0,0,360,184]} title={vi ? 'Các miền điện áp' : 'Voltage bands'} description={voltage+' · '+status}>
      <g fill="currentColor" textAnchor="middle" fontSize={14}>
        <rect x={30} y={40} width={300} height={32} rx={5} fill="var(--tint)"/>
        <rect x={120} y={40} width={120} height={32} fill="currentColor" opacity={0.14}/>
        <text x={75} y={61}>0</text><text x={180} y={61}>?</text><text x={285} y={61}>1</text>
        {[0,0.9,2.1,3].map(v => <text key={v} x={30+100*v} y={94}>{v.toLocaleString(locale)} V</text>)}
        <path d={`M${x} 29v45`} stroke="var(--accent)" strokeWidth={3}/>
        <text x={Math.max(32,Math.min(328,x))} y={22}>{voltage}</text>
        <Wire d="M89 146H112V134H150 M112 146V158H150 M224 146H281"/>
        <text x={53} y={151}>{voltage}</text>
        <rect x={150} y={120} width={74} height={52} rx={10} fill="var(--tint)" stroke="currentColor"/>
        <text x={187} y={151}>AND</text>
        <circle cx={295} cy={146} r={14} stroke="currentColor" fill={s.level === '1' ? 'var(--accent)' : 'none'}/>
        <text x={325} y={151}>{s.level}</text>
      </g>
    </Stage>
    <p aria-live="polite">{voltage} · Y = {s.level} · {status}</p>
    {[0,30,50,70,100].map(value => <button type="button" className={button} key={value}
      style={{ margin: 3 }} aria-pressed={s.vin === value}
      onClick={() => onParametersChange({ vin: value })}>{value}%</button>)}
    <figcaption>{vi ? 'Dấu ? cho biết chưa thể dự đoán trạng thái đèn.' : 'A ? means the LED state cannot be predicted.'}</figcaption>
  </figure>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { choices, createModel, isChoice } from '@htw/simulation-engine/models/circuit-types';
import { Battery, Lamp, Resistor, Switch, Wire } from '../../core/circuit';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';


const names = {
  "closed": [
    "Mạch kín",
    "Closed"
  ],
  "open": [
    "Mạch hở",
    "Open"
  ],
  "short": [
    "Ngắn mạch",
    "Short"
  ],
  "series": [
    "Nối tiếp",
    "Series"
  ],
  "parallel": [
    "Song song",
    "Parallel"
  ],
  "mixed": [
    "Hỗn hợp",
    "Mixed"
  ]
} as const;

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const reset = session?.reset;
  const { type } = parameters;
  useEffect(() => {
    if (isChoice(type) && set?.({ type }).ok) reset?.();
  }, [type, set, reset]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const name = names[s.type][vi ? 0 : 1];
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  const next = () => onParametersChange({ type: choices[(choices.indexOf(s.type) + 1) % choices.length]! });
  const lamp = (id: string, x: number, y: number, rotation = 90) => {
    const power = s.power[id]!;
    return <g>
      <circle cx={x} cy={y} r={20} fill="#f5b833" opacity={Math.min(1, power / 0.75)} />
      <Lamp x={x} y={y} rotation={rotation} lit={power > 0.01} />
      <text x={rotation ? x : x + 25} y={rotation ? y + 43 : 15} fill="currentColor" textAnchor="middle" fontSize={12}>
        {id.toUpperCase()} · {fmt(s.currents[id]! * 1000)} mA
      </text>
    </g>;
  };
  const short = s.type === 'short';
  const reading = name + ' · ' + (vi ? 'Dòng nguồn ' : 'Supply ') + fmt(s.total * 1000) + ' mA';
  const note = short ? (vi ? 'Dòng qua dây tắt lớn gấp 100 lần dòng qua A. Chỉ thử trên màn hình!'
    : 'The bypass carries 100 times the current in A. Simulation only!')
    : (vi ? 'Mỗi đèn có điện trở 10 Ω. Quầng sáng biểu thị công suất.' : 'Each lamp is 10 Ω. Halo intensity indicates power.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <strong>{reading}</strong>
    <Stage viewBox={[0, 0, 360, 200]} title={name}
      description={[reading, ...['a','b','c'].filter(id => id in s.currents)
        .map(id => id.toUpperCase() + ' ' + fmt(s.currents[id]! * 1000) + ' mA'), note].join('. ')}
      style={{ display: 'block', maxWidth: 540, margin: 'auto' }}>
      <Wire d="M34 76V36H66 M114 36H122 M170 36H178 M226 36H300V76 M300 124V172H34V124" />
      <Battery x={34} y={100} rotation={90} />
      <Resistor x={90} y={36} />
      <Switch x={146} y={36} closed={s.type !== 'open'} />
      <text x={78} y={20} fill="currentColor">1 Ω</text>
      <text x={51} y={105} fill="currentColor">3 V</text>
      {s.extra ? lamp('b', 202, 36, 0) : <Wire d="M178 36H226" />}
      {lamp('a', 300, 100)}
      {(s.split || short) && <Wire d="M232 36V55H160V76 M160 124V172" />}
      {s.split && lamp('c', 160, 100)}
      {short && <><Resistor x={160} y={100} rotation={90} />
        <text x={178} y={105} fill="currentColor">{fmt(0.1)} Ω</text></>}
    </Stage>
    <figcaption>{note}</figcaption>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={next}>{vi ? 'Đổi kiểu mạch' : 'Next circuit'}</button>

  </figure>;
}

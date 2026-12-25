'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { accepts, createModel } from '../model';
import { Battery, Wire, Resistor } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function LessonView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  useEffect(() => {
    if (accepts(parameters)) set?.(parameters);
  }, [parameters, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const format = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const { params, supply, i1, i2, i3, v1, v2, v3 } = session.state;
  const title = vi ? 'Hai định luật Kirchhoff' : 'Kirchhoff’s rules';
  const currents = params.show === 'currents';
  const labels = currents
    ? [i1, i2, i3].map(i => format(i * 1000) + ' mA')
    : [v1, v2, v3].map(v => format(v) + ' V');
  const reading = currents ? 'I1 = I2 + I3 · ' + labels.join(' / ')
    : 'V1 + V2 = V1 + V3 = ' + supply + ' V · ' + labels.join(' / ');
  const hint = currents
    ? (vi ? 'Dòng qua R1 chia tại chấm tròn phía trên.' : 'Current through R1 splits at the upper dot.')
    : (vi ? 'Hai đầu R2 và R3 nối cùng cặp nút.' : 'R2 and R3 span the same pair of nodes.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0, 0, 360, 220]} title={title} description={reading + '. ' + hint}
      style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <Battery x={36} y={114} rotation={90} />
        <text x={36} y={75}>{supply} V</text>
        <Wire d="M36 90V48H86 M134 48H190 M190 186H36V138" flowSpeed={i1 * 3000} />
        <Wire d="M190 48V90 M190 138V186" flowSpeed={i2 * 3000} />
        <Wire d="M190 48H315V90 M315 138V186H190" flowSpeed={i3 * 3000} />
        <circle cx={190} cy={48} r={5} /><circle cx={190} cy={186} r={5} />
        <Resistor x={110} y={48} />
        <Resistor x={190} y={114} rotation={90} />
        <Resistor x={315} y={114} rotation={90} />
        <text x={110} y={23}>R1 · {params.r1} Ω</text>
        <text x={130} y={110}>R2 · {params.r2} Ω</text>
        <text x={257} y={110}>R3 · {params.r3} Ω</text>
        <g fill="var(--accent)" fontWeight={700}>
          <text x={110} y={76}>{labels[0]}</text>
          <text x={130} y={134}>{labels[1]}</text>
          <text x={257} y={134}>{labels[2]}</text>
        </g>
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
        onClick={() => onParametersChange({ on: !params.on })}>{params.on ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}</button>
      <strong aria-live="polite">{reading}</strong>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{hint}</figcaption>
  </figure>;
}

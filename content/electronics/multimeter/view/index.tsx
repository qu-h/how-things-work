'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { accepts, createModel, tests } from '../model';
import { Battery, Wire, Resistor, Lamp } from '@htw/renderer-2d/core/circuit';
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
  const { params: { test }, isolated, unit, socket, value } = session.state;
  const title = vi ? 'Đồng hồ vạn năng' : 'Multimeter';
  const digits = isolated ? value.toLocaleString(locale, { maximumFractionDigits: 1 }) : format(value);
  const reading = digits + ' ' + unit + ' · COM / ' + socket;
  const notes = {
    battery: ['Đo giữa hai cực pin.', 'Across the battery terminals.'],
    vres: ['Đo song song với điện trở.', 'Across the resistor.'],
    vbulb: ['Đo song song với đèn.', 'Across the lamp.'],
    current: ['Đồng hồ nối tiếp ở dây về.', 'Meter in series in the return path.'],
    resistance: ['Điện trở đã tách khỏi mạch.', 'Resistor isolated from the circuit.'],
    continuity: ['Dây đã ngắt nguồn và còn thông.', 'Unpowered wire has continuity.'],
  };
  const hint = notes[test][vi ? 0 : 1]!;
  const next = tests[(tests.indexOf(test) + 1) % tests.length]!;
  const [red, black] = {
    battery: ['34 56', '34 142'], vres: ['78 40', '152 40'], vbulb: ['196 58', '196 140'],
    current: ['150 162', '80 162'], resistance: ['60 100', '170 100'], continuity: ['60 100', '170 100'],
  }[test];
  const dial = test === 'continuity' ? '•)))' : unit === 'V' ? 'V⎓' : unit;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0, 0, 360, 220]} title={title} description={reading + '. ' + hint}
      style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        {isolated ? <>
          <Wire d={test === 'continuity' ? 'M60 100H170' : 'M60 100H91 M139 100H170'} />
          {test === 'resistance' && <Resistor x={115} y={100} />}
          <text x={115} y={72}>{test === 'continuity' ? (vi ? 'Dây' : 'Wire') : '20 Ω'}</text>
        </> : <>
          <Wire d="M34 76V40H91 M139 40H196V76 M196 124V162H150 M80 162H34V124" />
          {test !== 'current' && <Wire d="M150 162H80" />}
          <Battery x={34} y={100} rotation={90} />
          <Resistor x={115} y={40} /><Lamp x={196} y={100} rotation={90} lit />
          <text x={68} y={105}>3 V</text><text x={115} y={24}>20 Ω</text>
          <text x={155} y={105}>10 Ω</text>
        </>}
        <rect x={228} y={32} width={126} height={146} rx={14} fill="var(--tint)" stroke="currentColor" />
        <text x={291} y={65} fontSize={21} fontWeight={700}>{digits} {unit}</text>
        <circle cx={291} cy={102} r={25} fill="var(--surface)" />
        <text x={291} y={107}>{dial}</text>
        <text x={264} y={153}>{socket}</text><text x={327} y={153}>COM</text>
        <Wire d={'M264 167V192L' + red} stroke="#dc4545" strokeWidth={3} />
        <Wire d={'M327 167V208L' + black} stroke="currentColor" strokeDasharray="5 3" strokeWidth={3} />
        <circle transform={'translate(' + red + ')'} r={5} fill="#dc4545" />
        <circle transform={'translate(' + black + ')'} r={5} />
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
        onClick={() => onParametersChange({ test: next })}>{vi ? 'Phép đo tiếp theo' : 'Next test'}</button>
      <strong aria-live="polite">{reading}</strong>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{hint}</figcaption>
  </figure>;
}

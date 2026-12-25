'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createSeriesLedModel, isColor, type Color } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const colors = {
  red: ['#ff4949', 'Đỏ', 'Red'], orange: ['#fb923c', 'Cam', 'Orange'],
  yellow: ['#facc15', 'Vàng', 'Yellow'], green: ['#22c55e', 'Xanh lá', 'Green'],
  blue: ['#4285ff', 'Xanh lam', 'Blue'], white: ['#fff', 'Trắng', 'White'],
} as const;
const choices = Object.keys(colors) as Color[];

export default function SeriesLedView({ locale, parameters, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createSeriesLedModel);
  const set = session?.setParameters;
  const { cells, color2 } = parameters;
  useEffect(() => {
    if (typeof cells === 'number' && isColor(color2)) set?.({ cells, color2 });
  }, [set, cells, color2]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const voltage = (v: number) => fmt.format(v) + ' V';
  const current = s.ma < 0.001 ? '< 1 µA' : fmt.format(s.ma) + ' mA';
  const status = s.glow ? (vi ? 'Cả hai sáng' : 'Both lit') : (vi ? 'Cả hai tối' : 'Both dark');
  const swap = () => onParametersChange({ cells: s.cells === 2 ? 3 : 2 });
  const next = () => onParametersChange({ color2: choices[(choices.indexOf(s.color2) + 1) % choices.length]! });
  const name = colors[s.color2][vi ? 1 : 2];
  const labels = ['50 Ω', 'LED 1', 'LED 2'];
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'colour' ? (vi ? 'Đổi LED thứ hai. LED đỏ đầu tiên có còn sáng?' : 'Change LED 2. Does LED 1 stay lit?')
      : (vi ? 'Cộng ba số đo điện áp rồi so với nguồn.' : 'Add the three voltage drops and compare with the supply.')}</p>
    <Stage title={vi ? 'Hai LED nối tiếp' : 'Two LEDs in series'} viewBox={[0, 0, 360, 182]}
      description={[name, status, current].join(', ')} style={{ maxWidth: 560, margin: 'auto' }}>
      <Wire d="M24 83V54H56 M104 54H156 M204 54H256 M304 54H336V155H24V131" />
      <Battery x={24} y={107} rotation={90} />
      <Resistor x={80} y={54} />
      <LED x={180} y={54} glow={s.glow} glowColor={colors.red[0]} />
      <LED x={280} y={54} glow={s.glow} glowColor={colors[s.color2][0]} />
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        {s.drops.map((drop, i) => <g key={i} transform={'translate(' + (80 + 100 * i) + ' 0)'}>
          <text y={20}>{labels[i]}</text><text y={89}>{voltage(drop)}</text>
        </g>)}
        <text x={65} y={123}>{voltage(s.volts)}</text>
        <text x={186} y={123} fontWeight={700}>{current}</text>
        <text x={280} y={123}>{name}</text>
      </g>
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
      <button type="button" className={button} onClick={swap}>{vi ? 'Đổi nguồn' : 'Switch supply'}</button>
      <button type="button" className={button} onClick={next}>{vi ? 'Đổi màu LED 2' : 'Change LED 2 colour'}</button>
    </div>
    <figcaption aria-live="polite">{status} · {current} · {s.drops.map(voltage).join(' + ')} ≈ {voltage(s.volts)}</figcaption>
  </figure>;
}

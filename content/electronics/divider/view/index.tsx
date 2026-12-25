'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDividerModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function DividerView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createDividerModel);
  const set = session?.setParameters;
  const { r1, r2 } = parameters;
  useEffect(() => {
    if (typeof r1 === 'number' && typeof r2 === 'number') set?.({ r1, r2 });
  }, [set, r1, r2]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const summary = `V1 = ${format(s.v1)} V · V2 = ${format(s.v2)} V · I = ${format(s.current * 1000)} mA`;
  const prompts = {
    equal: vi ? 'Hai điện trở bằng nhau chia 3 V thế nào?' : 'How do equal resistors split 3 V?',
    ratio: vi ? 'Tăng R2. Điện áp tại điểm giữa thay đổi ra sao?' : 'Increase R2. What happens at the tap?',
    scale: vi ? 'Tăng gấp đôi cả hai điện trở. Đại lượng nào đổi?' : 'Double both resistances. What changes?',
  };
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId as keyof typeof prompts] ?? prompts.equal}</p>
    <Stage viewBox={[0, 0, 340, 218]} title={vi ? 'Mạch chia áp' : 'Voltage divider'}
      description={summary} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Battery x={42} y={100} rotation={90} />
      <Wire d="M42 76V20H164V36 M164 84V116 M164 164V180H42V124" />
      <Wire d="M164 20H266V42 M266 78V122 M266 158V180H164 M164 100H266" stroke="var(--accent)" />
      <circle cx={164} cy={100} r={4} fill="var(--accent)" />
      <g textAnchor="middle" fill="currentColor" fontSize={13}>
        <text x={17} y={105}>3 V</text>
        <text x={210} y={94}>Vout</text>
        {[s.r1, s.r2].map((r, i) => <g key={i} transform={`translate(0 ${60 + 80 * i})`}>
          <Resistor x={164} rotation={90} />
          <text x={105} y={5}>R{i + 1} · {format(r)} Ω</text>
          <rect x={212} y={-18} width={108} height={36} rx={10} fill="var(--tint)" stroke="var(--accent)" />
          <text x={266} y={5}>V{i + 1} · {format(i ? s.v2 : s.v1)} V</text>
        </g>)}
      </g>
      <rect x={42} y={196} width={224} height={10} fill="var(--muted)" />
      <rect x={42} y={196} width={224 * s.v1 / 3} height={10} fill="var(--accent)" />
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <button type="button" className={button} onClick={() => onParametersChange({ r1: s.r2, r2: s.r1 })}>
        {vi ? 'Đổi chỗ R1 và R2' : 'Swap R1 and R2'}
      </button>
      <button type="button" className={button} onClick={() => onParametersChange({ r1: 1000, r2: 2000 })}>
        R1 = 1 kΩ · R2 = 2 kΩ
      </button>
    </div>
    <p aria-live="polite"><strong>{summary}</strong></p>
    <figcaption>{vi ? 'Thanh dưới biểu diễn V1 bên trái và V2 bên phải. V2 là điện áp ra so với cực âm.'
      : 'The bar shows V1 on the left and V2 on the right. V2 is the output relative to the negative terminal.'}</figcaption>
  </figure>;
}

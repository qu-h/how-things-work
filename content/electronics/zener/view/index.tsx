'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createZenerModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Zener } from '@htw/renderer-2d/core/components';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const prompts: Record<string, string[]> = {
  "below": [
    "Đặt nguồn ở 3 V, vạch về cực dương.",
    "Set 3 V with the band toward positive."
  ],
  "clamp": [
    "Tăng từ 6 lên 9 V. Theo dõi chấm trên đồ thị.",
    "Raise the supply from 6 to 9 V. Follow the dot."
  ],
  "flip": [
    "Giữ 6 V và đảo điốt.",
    "Hold at 6 V and flip the diode."
  ]
};

export default function ZenerView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createZenerModel);
  const set = session?.setParameters;
  const { dir, volts } = parameters;
  useEffect(() => {
    if (typeof volts === 'number' && (dir === 'forward' || dir === 'reverse')) set?.({ dir, volts });
  }, [dir, volts, set]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const forward = s.dir === 'forward';
  const flip = () => onParametersChange({ dir: forward ? 'reverse' : 'forward' });
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const status = forward ? (vi ? 'Dẫn thuận' : 'Forward conduction') : s.volts < 4.7
    ? (vi ? 'Dưới ngưỡng' : 'Below breakdown') : (vi ? 'Ổn áp' : 'Regulating');
  const reading = status + ' · ' + fmt(s.current * 1000) + ' mA · ' + fmt(s.drop) + ' V';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 340, 310]} title={vi ? 'Mạch điốt' : 'Diode circuit'}
      description={reading} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Wire d="M44 76V48H90 M138 48H196 M244 48H294V148H44V124" />
      <Battery x={44} y={100} rotation={90} />
      <Resistor x={114} y={48} />
      <g onClick={flip} style={{ cursor: 'pointer' }}>
        <rect x={192} y={23} width={56} height={50} fill="transparent" />
        <Zener x={220} y={48} rotation={forward ? 0 : 180} />
      </g>
      
      <g textAnchor="middle" fill="currentColor" fontSize={14}>
        <text x={20} y={105}>{s.volts} V</text>
        <text x={114} y={25}>220 Ω</text>
        <text x={220} y={25}>{forward ? 'A → K' : 'K ← A'}</text>
        <text x={114} y={78}>{fmt(s.resistor)} V</text>
        <text x={220} y={78}>{fmt(s.drop)} V</text>
        <text x={160} y={118} fontWeight={700}>{fmt(s.current * 1000)} mA</text>
        
      </g>
      <g transform="translate(20 166)">
        <CurveChart points={s.curve} height={136} xLabel={vi ? 'Nguồn (V)' : 'Supply (V)'}
          yLabel={vi ? 'Điện áp Zener (V)' : 'Zener voltage (V)'} />
        <circle cx={8 + 284 * s.volts / 9} cy={114 - 92 * s.drop / s.curve[18]![1]} r={5} fill="currentColor" />
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={flip}>{vi ? 'Đảo chiều điốt' : 'Flip diode'}</button>
    <p aria-live="polite"><strong>{reading}</strong></p>
    <figcaption>{vi ? 'K là catốt, phía có vạch. Số đo dưới mỗi linh kiện là độ lớn điện áp hai đầu.'
      : 'K marks the banded cathode. Values below the components show voltage magnitudes.'}</figcaption>
  </figure>;
}

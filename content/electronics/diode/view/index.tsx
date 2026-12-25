'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDiodeModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Diode, LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const prompts: Record<string, string[]> = {
  "band": [
    "Tìm vạch K ở phía LED.",
    "Find K on the LED side."
  ],
  "budget": [
    "Cộng ba số đo điện áp.",
    "Add the three voltage readings."
  ],
  "reverse": [
    "Đảo điốt. Điện áp tập trung ở đâu?",
    "Flip the diode. Where does most of the voltage appear?"
  ]
};

export default function DiodeView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createDiodeModel);
  const set = session?.setParameters;
  const { dir } = parameters;
  useEffect(() => {
    if ((dir === 'forward' || dir === 'reverse')) set?.({ dir });
  }, [dir, set]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const forward = s.dir === 'forward';
  const flip = () => onParametersChange({ dir: forward ? 'reverse' : 'forward' });
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const status = forward ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const reading = status + ' · ' + fmt(s.current * 1000) + ' mA · ' + fmt(s.drop) + ' V';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 340, 176]} title={vi ? 'Mạch điốt' : 'Diode circuit'}
      description={reading} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Wire d="M44 76V48H90 M138 48H196 M244 48H294V74 M294 122V148H44V124" />
      <Battery x={44} y={100} rotation={90} />
      <Resistor x={114} y={48} />
      <g onClick={flip} style={{ cursor: 'pointer' }}>
        <rect x={192} y={23} width={56} height={50} fill="transparent" />
        <Diode x={220} y={48} rotation={forward ? 0 : 180} />
      </g>
      <LED x={294} y={98} rotation={90} glow={Math.min(1, s.current / 0.01)} glowColor="#ef4444" />
      <g textAnchor="middle" fill="currentColor" fontSize={14}>
        <text x={20} y={105}>3 V</text>
        <text x={114} y={25}>100 Ω</text>
        <text x={220} y={25}>{forward ? 'A → K' : 'K ← A'}</text>
        <text x={114} y={78}>{fmt(s.resistor)} V</text>
        <text x={220} y={78}>{fmt(s.drop)} V</text>
        <text x={160} y={118} fontWeight={700}>{fmt(s.current * 1000)} mA</text>
        <text x={248} y={115}>{fmt(s.led)} V</text>
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={flip}>{vi ? 'Đảo chiều điốt' : 'Flip diode'}</button>
    <p aria-live="polite"><strong>{reading}</strong></p>
    <figcaption>{vi ? 'K là catốt, phía có vạch. Số đo dưới mỗi linh kiện là độ lớn điện áp hai đầu.'
      : 'K marks the banded cathode. Values below the components show voltage magnitudes.'}</figcaption>
  </figure>;
}

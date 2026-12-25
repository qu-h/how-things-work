'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createConductorsModel, isMaterial, samples, type Material } from '../model';
import { Battery, Lamp, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const materials = Object.keys(samples) as Material[];
const names = {
  vi: { copper: 'Đồng', clip: 'Kẹp giấy thép', graphite: 'Than chì', wood: 'Gỗ khô', rubber: 'Cao su' },
  en: { copper: 'Copper', clip: 'Steel clip', graphite: 'Graphite', wood: 'Dry wood', rubber: 'Rubber' },
};
const prompts: Record<string, [string, string]> = {
  metals: ['Thay đồng bằng kẹp giấy. Bạn có thấy độ sáng thay đổi không?', 'Swap copper for the clip. Can you see a difference?'],
  graphite: ['Thử than chì. Dòng điện giảm bao nhiêu?', 'Try graphite. How much does the current fall?'],
  insulators: ['So sánh gỗ khô và cao su. Đèn tắt có nghĩa là dòng điện bằng 0 không?', 'Compare dry wood and rubber. Does a dark lamp mean zero current?'],
};
const colors = { copper: '#c87a47', clip: '#929da6', graphite: '#565966', wood: '#ad824e', rubber: '#30323a' };

export default function ConductorsView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createConductorsModel);
  const set = session?.setParameters;
  const selected = parameters.material;
  useEffect(() => {
    if (isMaterial(selected)) set?.({ material: selected });
  }, [selected, set]);
  if (!session) return null;
  const { material, brightness, current, resistance, lit } = session.state;
  const vi = locale === 'vi';
  const name = names[locale][material];
  const status = !lit ? (vi ? 'Đèn tắt' : 'Lamp off') : brightness < 0.5
    ? (vi ? 'Đèn sáng yếu' : 'Dim lamp') : (vi ? 'Đèn sáng mạnh' : 'Bright lamp');
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const reading = current < 1e-9 ? format.format(current * 1e12) + ' pA' : format.format(current * 1000) + ' mA';
  const ohms = resistance >= 1e9 ? format.format(resistance / 1e9) + ' GΩ' : format.format(resistance) + ' Ω';
  const next = () => onParametersChange({ material: materials[(materials.indexOf(material) + 1) % materials.length]! });
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{(prompts[stepId] ?? prompts.metals)![vi ? 0 : 1]}</p>
    <Stage viewBox={[0,0,340,190]} title={vi ? 'Mạch thử vật liệu' : 'Material tester'}
      description={['3 V', name, ohms, reading, status].join(', ')}
      style={{ display: 'block', maxWidth: 520, margin: 'auto' }}>
      <Wire d="M46 81V54H109 M231 54H294V81 M294 129V161H46V129"
        strokeWidth={3} flowSpeed={lit ? 140 * current : 0} flowColor="var(--accent)" />
      <Battery x={46} y={105} rotation={90} />
      <circle cx={294} cy={105} r={15 + brightness * 13} fill="#f5b833" opacity={brightness * 0.7} />
      <Lamp x={294} y={105} rotation={90} lit={lit} />
      <g data-part="sample" onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={99} y={30} width={142} height={48} fill="transparent" />
        <rect x={109} y={44} width={122} height={20} rx={5} fill={colors[material]} stroke="currentColor" />
        {[109,231].map(x => <circle key={x} cx={x} cy={54} r={6} fill="var(--surface)" stroke="currentColor" strokeWidth={3} />)}
      </g>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={170} y={28}>{name}</text><text x={170} y={89}>{ohms}</text>
        <text x={170} y={119} fontWeight={700}>{reading}</text>
        <text x={20} y={110}>3 V</text><text x={248} y={110}>10 Ω</text>
      </g>
    </Stage>
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
        onClick={next}>{vi ? 'Đổi mẫu thử' : 'Next sample'}</button>
      <strong aria-live="polite">{name} · {status} · {reading}</strong>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{vi
      ? 'Hai chấm tròn là tiếp điểm. Chạm vào mẫu giữa hai điểm để thay vật liệu.'
      : 'The dots are contacts. Tap the sample between them to swap materials.'}</figcaption>
  </figure>;
}

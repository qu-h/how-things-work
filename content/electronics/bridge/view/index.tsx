'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createBridgeModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function BridgeView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createBridgeModel);
  const set = session?.setParameters;
  const { pot, rx, voltage } = parameters;
  useEffect(() => {
    if (typeof pot === 'number' && typeof rx === 'string' && typeof voltage === 'number')
      set?.({ pot, rx, voltage });
  }, [pot, rx, voltage, set]);
  if (!session) return null;
  const s = session.state;
  const t = (vi: string, en: string) => locale === 'vi' ? vi : en;
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const meter = f(s.difference * 1000) + ' mV';
  const reading = 'A = ' + f(s.a) + ' V · B = ' + f(s.b) + ' V · A − B = ' + meter;
  const hint = s.balanced ? t('Cân bằng', 'Balanced') + ' · Rx = ' + f(s.r3) + ' Ω'
    : s.difference > 0 ? t('Giảm R3 để nâng điện áp B.', 'Decrease R3 to raise B.')
    : t('Tăng R3 để hạ điện áp B.', 'Increase R3 to lower B.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'source' ? t('Đổi nguồn khi cầu cân bằng. Kim có lệch không?', 'Change supply at balance. Does the pointer move?')
      : stepId === 'reference' ? t('So sánh điện áp A với nguồn.', 'Compare A with the supply.')
      : t('Chỉnh R3 để đưa kim về giữa.', 'Adjust R3 to centre the pointer.')}</p>
    <Stage viewBox={[0,0,360,260]} title={t('Cầu Wheatstone', 'Wheatstone bridge')}
      description={reading + ' · ' + hint} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Wire d="M24 86V16H260V39 M24 134V204H260V181 M104 16V39 M104 181V204 M104 87V133 M260 87V133 M104 110H161 M203 110H260" />
      <Battery x={24} y={110} rotation={90} />
      {[104,260].map(x => <g key={x}>
        <Resistor x={x} y={63} rotation={90} /><Resistor x={x} y={157} rotation={90} />
        <circle cx={x} cy={110} r={4} fill="var(--accent)" />
      </g>)}
      <path d="M246 76L274 49L272 57M274 49L266 51" stroke="currentColor" strokeWidth={2} fill="none" />
      <circle cx={182} cy={110} r={21} fill="var(--tint)" stroke="currentColor" />
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={54} y={115}>{f(s.voltage)} V</text>
        <text x={68} y={57}>R1</text><text x={68} y={73}>1 kΩ</text>
        <text x={68} y={151}>R2</text><text x={68} y={167}>1 kΩ</text>
        <text x={316} y={57}>R3</text><text x={316} y={73}>{f(s.r3)} Ω</text>
        <text x={316} y={151}>Rx</text><text x={316} y={167}>{s.balanced ? f(s.r3) + ' Ω' : '?'}</text>
        <text x={119} y={101}>A</text><text x={245} y={101}>B</text>
        <text x={182} y={115}>V</text><text x={182} y={152}>{meter}</text>
        <text x={27} y={235}>−</text><text x={337} y={235}>+</text><text x={182} y={254}>0</text>
      </g>
      <path d="M44 230H320 M182 218V239" stroke="currentColor" strokeWidth={2} />
      <circle cx={182 + 276 * s.difference / s.voltage} cy={230} r={7} fill="var(--accent)" />
    </Stage>
    {parameters.board === true && <div style={{ background: 'var(--tint)', borderRadius: 12, padding: 12 }}>
      <strong>{t('Bảng cắm · mỗi hàng là một nút', 'Breadboard · each row is one node')}</strong>
      {[
        ['+', 'R1 ↑', 'R3 ↑', '+'],
        ['A', 'R1 ↓', 'R2 ↑', 'V+'],
        ['B', 'R3 ↓', 'Rx ↑', 'V−'],
        ['−', 'R2 ↓', 'Rx ↓', '−'],
      ].map(([node, ...pins]) => <div key={node} style={{ display: 'flex', gap: 8, paddingBlock: 6 }}>
        <b>{node}</b>
        {pins.map(pin => <span key={pin} style={{ flex: 1, borderBottom: '2px solid var(--accent)' }}>● {pin}</span>)}
      </div>)}
      <small>{t('↑ chân trên · ↓ chân dưới · V+ và V− là hai que đo', '↑ upper lead · ↓ lower lead · V+ and V− are the probes')}</small>
    </div>}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      {[-1,1].map(delta => <button key={delta} type="button"
        className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)] disabled:opacity-50"
        disabled={s.pot + delta < 0 || s.pot + delta > 100}
        onClick={() => onParametersChange({ pot: s.pot + delta })}>
        R3 {delta < 0 ? '−' : '+'} 100 Ω
      </button>)}
    </div>
    <figcaption aria-live="polite">{reading}<br /><strong>{hint}</strong></figcaption>
  </figure>;
}

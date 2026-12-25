'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPwmModel } from '../model';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Diode, LED } from '@htw/renderer-2d/core/components';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Trace } from '../../tone/view/trace';

export default function PwmView({ parameters, locale, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createPwmModel);
  const set = session?.setParameters;
  const pot = parameters.pot;
  useEffect(() => {
    if (typeof pot === 'number') set?.({ pot });
  }, [pot, set]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const f = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const duty = f(s.duty * 100) + '%';
  const status = s.low === 0 ? (vi ? 'Luôn bật' : 'Always on') : Math.round(s.frequency) + ' Hz';
  const reading = (vi ? 'Hệ số lấp đầy ' : 'Duty cycle ') + duty + ' · ' + status;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'paths' ? (vi ? 'Cộng điện trở hai đường nạp và xả.' : 'Add the two path resistances.')
      : stepId === 'current' ? (vi ? 'So sánh dòng trung bình với dòng khi bật.' : 'Compare average and on-state current.')
      : (vi ? 'Quan sát độ rộng xung khi chỉnh độ sáng.' : 'Watch pulse width as you adjust brightness.')}</p>
    <Stage viewBox={[0,0,350,217]} title={vi ? 'Điện áp ra của 555' : '555 output voltage'}
      description={reading} style={{ maxWidth: 560, margin: 'auto', display: 'block' }}>
      <g fill="currentColor" textAnchor="middle" fontSize={13}>
        <text x={84} y={26}>{duty} · {status}</text>
        <LED x={282} y={25} glow={s.duty} glowColor="#ef4444" />
        <Trace high={s.high} low={s.low} />
        <path d={`M40 ${108 - 56 * s.duty}h280`} stroke="currentColor" strokeDasharray="4 4" />
        <Diode x={43} y={162} /><Diode x={43} y={194} rotation={180} />
        <text x={80} y={166} textAnchor="start">{vi ? 'Nạp' : 'Charge'} · {f(s.charge / 1000)} kΩ · {f(s.high * 1000)} ms</text>
        <text x={80} y={198} textAnchor="start">{vi ? 'Xả' : 'Discharge'} · {f(s.discharge / 1000)} kΩ · {f(s.low * 1000)} ms</text>
      </g>
    </Stage>
    <p aria-live="polite">{reading} · {vi ? 'Dòng trung bình' : 'Mean current'} {f(s.average)} mA</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {[0,45,100].map(value => <button key={value} type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
        aria-pressed={s.pot === value} onClick={() => onParametersChange({ pot: value })}>
        {vi ? 'Núm' : 'Knob'} {value}%
      </button>)}
    </div>
    <figcaption>{vi ? 'Nét đứt là điện áp trung bình' : 'Dashed line shows mean voltage'} ({f(s.voltage)} V).
      {' '}{vi ? 'Dòng khi bật' : 'On current'} {f(s.peak)} mA.</figcaption>
  </figure>;
}

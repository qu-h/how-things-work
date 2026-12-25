'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createCounterModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const hints: Record<string, [string, string]> = {
  pulse: ['Nhấn một lần. Đèn nào sáng trước?', 'Press once. Which light comes on first?'],
  sum: ['Dừng ở lần nhấn thứ năm. Cộng các trọng số đang sáng.', 'Stop at five presses. Add the lit weights.'],
  carry: ['Từ 7 sang 8, có mấy đèn đổi trạng thái?', 'How many lights change from 7 to 8?'],
  wrap: ['Dự đoán kết quả sau 1111.', 'Predict what follows 1111.'],
};

export default function CounterView({ locale, stepId }: LessonViewProps) {
  const session = useSimulation(createCounterModel);
  if (!session) return null;
  const vi = locale === 'vi';
  const { step, value, outputs } = session.state;
  const bits = outputs.map(o => o.bit).join('');
  const sum = outputs.filter(o => o.bit).map(o => o.weight).join(' + ') || '0';
  const reading = (vi ? 'Số xung' : 'Pulses') + ' ' + step + ' · ' + bits + '₂ · ' + sum + ' = ' + value;
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-4 py-2 text-[var(--accent)]';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{hints[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 340, 228]} title={vi ? 'Bộ đếm bốn bit' : 'Four-bit counter'}
      description={reading} style={{ display: 'block', maxWidth: 480, margin: 'auto' }}>
      <rect x="14" y="8" width="312" height="50" rx="9" fill="var(--tint)" stroke="currentColor" />
      <g fill="currentColor" textAnchor="middle" fontSize="14">
        <text x="170" y="28" fontWeight="bold">74HC393</text>
        {outputs.map(({ weight, bit, current }, i) => {
          const lit = current > 0.001;
          return <g key={weight} transform={`translate(${50 + i * 80} 0)`}>
            <text y="48">Q{3 - i}</text>
            <Wire d="M0 58V66 M0 114V123 M0 161V174" />
            <Resistor x={0} y={90} rotation={90} />
            <circle cy="142" r="19" fill={lit ? '#ff6961' : 'var(--surface)'} stroke="currentColor" strokeWidth="2" />
            <text y="148" fontSize="18" fontWeight="bold" fill={lit ? '#291015' : 'currentColor'}>{bit}</text>
            <text y="209" fontSize="22" fontWeight="bold">{weight}</text>
          </g>;
        })}
        <Wire d="M50 174H290" />
        <text x="316" y="179">0 V</text>
      </g>
    </Stage>
    <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
      <button type="button" className={button} onClick={session.stepForward}>{vi ? 'Đếm +1' : 'Count +1'}</button>
      <button type="button" className={button} onClick={session.reset}>{vi ? 'Đặt lại' : 'Reset'}</button>
    </div>
    <p aria-live="polite" style={{ textAlign: 'center', fontWeight: 700 }}>{reading}</p>
    <figcaption>{vi ? 'Số dưới mỗi đèn là trọng số. Mỗi nhánh có điện trở 1 kΩ.'
      : 'The number below each LED is its weight. Each branch has a 1 kΩ resistor.'}</figcaption>
  </figure>;
}

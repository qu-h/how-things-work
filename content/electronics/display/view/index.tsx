'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDisplayModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const bars = ['M221 35H285', 'M296 46V110', 'M296 132V196', 'M221 207H285',
  'M210 132V196', 'M210 46V110', 'M221 121H285'];
const centers = [[253,35], [296,78], [296,164], [253,207], [210,164], [210,78], [253,121]];
const hints: Record<string, [string, string]> = {
  trace: ['Tìm hai đoạn tắt khi hiện số 5.', 'Find the two dark segments in 5.'],
  compare: ['Từ 1 sang 7, đoạn nào sáng thêm?', 'Which segment joins 1 to form 7?'],
  middle: ['So sánh thanh ngang giữa của 0 và 8.', 'Compare the middle bar in 0 and 8.'],
};

export default function DisplayView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createDisplayModel);
  const set = session?.setParameters;
  const selected = parameters.digit;
  useEffect(() => {
    if (typeof selected === 'number') set?.({ digit: selected });
  }, [set, selected]);
  if (!session) return null;
  const { digit, bcd, segments, current } = session.state;
  const vi = locale === 'vi';
  const next = () => onParametersChange({ digit: (digit + 1) % 10 });
  const litNames = segments.filter(s => s.lit).map(s => s.name).join(', ');
  const reading = (vi ? 'Chữ số ' : 'Digit ') + digit + ' · BCD ' + bcd +
    (vi ? ' · Đoạn sáng ' : ' · Lit segments ') + litNames + ' · ' +
    new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(current * 1000) + ' mA';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{hints[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0,0,336,246]} title={vi ? 'LED bảy đoạn' : 'Seven-segment LED'}
      description={reading} style={{ display: 'block', maxWidth: 480, margin: 'auto' }}>
      <g textAnchor="middle" fill="currentColor" fontSize="14">
        <text x="84" y="18" fontWeight="bold">BCD {bcd}</text>
        <rect x="178" y="10" width="150" height="222" rx="15" fill="#141a24" />
        {segments.map(({ name, lit }, i) => {
          const [x, y] = centers[i]!;
          return <g key={name}>
            <g transform={`translate(0 ${40 + 28 * i})`}>
              <text x="19" y="5">{lit ? '5 V' : '0 V'}</text>
              <Wire d="M37 0H53 M101 0H117" />
              <Resistor x={77} y={0} />
              <text x="140" y="5" fontWeight="bold">{name} = {Number(lit)}</text>
            </g>
            <path d={bars[i]} stroke={lit ? '#ff806f' : '#394456'} strokeWidth="18" strokeLinecap="round" />
            <text x={x} y={y! + 5} fill={lit ? '#240e07' : '#fff'} fontWeight="bold">{name}</text>
          </g>;
        })}
        <rect x="178" y="10" width="150" height="222" fill="transparent" onClick={next} style={{ cursor: 'pointer' }} />
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-4 py-2 text-[var(--accent)]"
      onClick={next}>{vi ? 'Chữ số tiếp theo' : 'Next digit'}</button>
    <p aria-live="polite"><strong>{reading}</strong></p>
    <figcaption>{vi ? 'Chạm vào màn hình số để đổi chữ số. Mỗi đoạn có điện trở 1 kΩ riêng. Số đo là tổng dòng qua các đoạn.'
      : 'Tap the display to change digits. Each segment has its own 1 kΩ resistor. The reading sums all segment currents.'}</figcaption>
  </figure>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createCircuitModel } from '@htw/simulation-engine/models/series-parallel';
import { Battery, Resistor, Wire } from '../../core/circuit';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';

const prompts: Record<string, [string, string]> = {
  series: ['Mắc nối tiếp. Cộng các độ sụt áp rồi so với điện áp nguồn.',
    'Connect in series. Add the drops and compare with the source voltage.'],
  parallel: ['Bật mắc song song. Dòng qua nhánh nào lớn hơn?',
    'Switch to parallel. Which branch carries more current?'],
  experiment: ['Bật R3. Dòng qua R1 có đổi không? Thử cả hai cách mắc.',
    'Enable R3. Does the current through R1 change? Try both connections.'],
};

export default function CircuitView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createCircuitModel);
  const update = session?.setParameters;
  const { voltage, parallel, third, r1, r2, r3 } = parameters;
  useEffect(() => {
    if (typeof voltage === 'number' && typeof parallel === 'boolean' && typeof third === 'boolean'
      && typeof r1 === 'number' && typeof r2 === 'number' && typeof r3 === 'number') {
      update?.({ voltage, parallel, third, r1, r2, r3 });
    }
  }, [update, voltage, parallel, third, r1, r2, r3]);

  if (!session) return null;
  const { parameters: p, total, equivalent, resistors } = session.state;
  const vi = locale === 'vi';
  const title = p.parallel ? (vi ? 'Mạch song song' : 'Parallel circuit')
    : (vi ? 'Mạch nối tiếp' : 'Series circuit');
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const amps = (a: number) => format.format(a * 1000) + ' mA';
  const summary = (vi ? 'Điện trở tương đương' : 'Equivalent resistance') + ': '
    + format.format(equivalent) + ' Ω · ' + (vi ? 'Dòng tổng' : 'Total current') + ': ' + amps(total);
  const bottom = p.parallel ? 38 + 50 * resistors.length : 106;
  const speed = (a: number) => a ? 12 + 35 * Math.sqrt(a / total) : 0;

  return (
    <figure style={{ margin: 0, color: 'var(--ink)' }}>
      <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
      <details>
        <summary>{vi ? 'Bảng cắm thử · các hàng nối chung' : 'Breadboard · connected rows'}</summary>
        <p>{vi ? 'Mỗi hàng ngang là một nút. Mỗi điện trở nối hai lỗ cùng tên.'
          : 'Each strip is one node. Each resistor joins two holes with matching labels.'}</p>
        {Array.from({ length: p.parallel ? 2 : resistors.length + 1 }, (_, row) => (
          <div key={row} style={{ display: 'flex', justifyContent: 'space-around', padding: 8,
            background: 'var(--tint)', marginBlock: 6 }}>
            <strong>{row === 0 ? '+' : row === (p.parallel ? 1 : resistors.length) ? '−' : row}</strong>
            {resistors.map((_, i) => <span key={i}>
              {p.parallel || row === i || row === i + 1 ? '● R' + (i + 1) : '○'}
            </span>)}
          </div>
        ))}
      </details>
      <Stage title={title} description={title + ', ' + p.voltage + ' V, ' + summary}
        viewBox={[0, 0, 340, bottom + 32]}
        style={{ display: 'block', width: '100%', maxWidth: 540, margin: 'auto' }}>
        <Battery x={170} y={bottom} />
        <text x={170} y={bottom + 25} fill="currentColor" textAnchor="middle">{p.voltage} V</text>
        <Wire d={`M146 ${bottom} H20 V38 M320 38 V${bottom} H194`} />
        {resistors.map((r, i) => {
          const width = 300 / resistors.length;
          const x = p.parallel ? 170 : 20 + width * (i + 0.5);
          const y = p.parallel ? 38 + 50 * i : 38;
          const half = p.parallel ? 150 : width / 2;
          return (
            <g key={i}>
              <Wire d={`M${x-half} ${y} H${x-24} M${x+24} ${y} H${x+half}`}
                flowSpeed={speed(r.current)} flowColor="var(--accent)" />
              <Resistor x={x} y={y} />
              <text x={x} y={y-15} fill="currentColor" fontSize={14} textAnchor="middle">
                R{i+1} · {r.resistance} Ω
              </text>
              {p.parallel && [20, 320].map(cx =>
                <circle key={cx} cx={cx} cy={y} r={4} fill="currentColor" />)}
            </g>
          );
        })}
      </Stage>
      <div aria-live="polite" style={{ background: 'var(--tint)', padding: '1rem', borderRadius: 12 }}>
        <strong>{title}</strong>
        <p>{summary}</p>
        <p><span aria-hidden style={{ fontSize: 24, color: 'var(--accent)', opacity: total / (total + 0.04) }}>●</span>
          {vi ? ' Đèn báo dòng tổng (minh họa)' : ' Total current indicator (illustrative)'}</p>
        <p>{p.parallel ? (vi ? 'Cùng điện áp, dòng tổng bằng tổng dòng các nhánh.'
          : 'Same voltage. Branch currents add up to the total.')
          : (vi ? 'Một đường đi, cùng dòng qua mọi điện trở.' : 'One path, the same current through every resistor.')}</p>
        <table style={{ width: '100%', textAlign: 'start', fontVariantNumeric: 'tabular-nums' }}>
          <thead><tr>
            <th>{vi ? 'Điện trở' : 'Resistor'}</th>
            <th>{vi ? 'Dòng điện' : 'Current'}</th>
            <th>{vi ? 'Sụt áp' : 'Drop'}</th>
          </tr></thead>
          <tbody>{resistors.map((r, i) => (
            <tr key={i} style={{ textAlign: 'center' }}>
              <th scope="row">
                <label>R{i+1} · {r.resistance} Ω
                  <input type="range" style={{ display: 'block', width: '100%', maxWidth: 120 }}
                    min={10} max={1000} step={10} value={r.resistance}
                    onChange={e => onParametersChange({ ['r' + (i + 1)]: e.currentTarget.valueAsNumber })} />
                </label>
              </th>
              <td>{amps(r.current)}</td>
              <td>{format.format(r.drop)} V</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <figcaption style={{ color: 'var(--muted)' }}>
        {vi ? 'Số đo đã làm tròn. Các vạch biểu thị chiều dòng điện quy ước.'
          : 'Readings are rounded. Dashes indicate conventional current flow.'}
      </figcaption>
    </figure>
  );
}

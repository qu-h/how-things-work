'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createLogicModel, isGate } from '@htw/simulation-engine/models/logic-gates';
import { useSimulation } from '../../core/use-simulation';

const prompts: Record<string, [string, string]> = {
  inputs: ['Chọn AND. Bật A rồi bật B. Khi nào Y bật?', 'Choose AND. Turn on A, then B. When does Y turn on?'],
  invert: ['So sánh AND với NAND trên cùng một hàng.', 'Compare AND with NAND on the same row.'],
  experiment: ['Tìm hàng mà OR và XOR cho kết quả khác nhau.', 'Find the row where OR and XOR disagree.'],
};

export default function LogicGates({ parameters, locale, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createLogicModel);
  const update = session?.setParameters;
  const { gate, a, b } = parameters;
  useEffect(() => {
    if (isGate(gate) && typeof a === 'boolean' && typeof b === 'boolean') {
      update?.({ gate, a, b });
    }
  }, [update, gate, a, b]);

  if (!session) return null;
  const { parameters: p, current, rows, y } = session.state;
  const vi = locale === 'vi';
  const unary = p.gate === 'not';
  const wire = <span aria-hidden style={{ flex: 1, borderTop: '2px solid var(--line)' }} />;

  return (
    <figure style={{ margin: 0, color: 'var(--ink)' }}>
      <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
      <output style={{ display: 'flex', alignItems: 'center', paddingBlock: 16, fontWeight: 700 }}>
        <span>A = {Number(p.a)}{!unary && <><br />B = {Number(p.b)}</>}</span>
        {wire}
        <span style={{ border: '2px solid var(--accent)', padding: '12px 16px', borderRadius: 8 }}>
          {p.gate.toUpperCase()}
        </span>
        {wire}
        <span style={{ padding: 10, borderRadius: 8, background: y ? 'var(--accent)' : 'var(--tint)',
          color: y ? 'var(--on-accent)' : 'var(--ink)' }}>Y = {Number(y)}</span>
      </output>
      {unary && <p>{vi ? 'NOT chỉ dùng A. B không ảnh hưởng đến Y.' : 'NOT uses only A. B has no effect on Y.'}</p>}
      <table style={{ width: '100%', textAlign: 'center', borderCollapse: 'collapse' }}>
        <caption style={{ fontWeight: 700, padding: 8 }}>{vi ? 'Bảng chân trị' : 'Truth table'}</caption>
        <thead><tr>
          <th scope="col">A</th>{!unary && <th scope="col">B</th>}<th scope="col">Y</th>
          <th scope="col">{vi ? 'Đầu vào' : 'Inputs'}</th>
        </tr></thead>
        <tbody>{rows.map((row, i) => {
          const active = i === current;
          return (
            <tr key={i} aria-current={active || undefined} style={{
              borderTop: '1px solid var(--line)', background: active ? 'var(--tint)' : undefined,
              fontWeight: active ? 700 : 400,
            }}>
              <td>{Number(row.a)}</td>{row.b !== null && <td>{Number(row.b)}</td>}
              <td>{Number(row.y)}</td>
              <td><button type="button" disabled={active}
                style={{ padding: 10, color: 'var(--accent)', textDecoration: active ? 'none' : 'underline' }}
                onClick={() => onParametersChange(row.b === null ? { a: row.a } : { a: row.a, b: row.b })}>
                {active ? (vi ? 'Đang chọn' : 'Current') : (vi ? 'Chọn' : 'Select')}
              </button></td>
            </tr>
          );
        })}</tbody>
      </table>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {(['a', 'b'] as const).map(key => unary && key === 'b' ? null :
          <button type="button" key={key} aria-pressed={p[key]} className="rounded-lg bg-[var(--tint)] p-3"
            onClick={() => onParametersChange({ [key]: !p[key] })}>
            {vi ? 'Đảo' : 'Flip'} {key.toUpperCase()}
          </button>)}
        <span><span aria-hidden style={{ color: 'var(--accent)' }}>{y ? '●' : '○'}</span>
          {' LED '}{y ? (vi ? 'sáng' : 'on') : (vi ? 'tắt' : 'off')} · {y ? 3 : 0} V
          {vi ? ' (ví dụ)' : ' (example)'}</span>
      </div>
    </figure>
  );
}

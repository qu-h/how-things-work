'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createNandModel, isBuild } from '../model';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Wire } from '@htw/renderer-2d/core/circuit';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function NandView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createNandModel);
  const vi = locale === 'vi';
  const { a, b, build } = parameters;
  const set = session?.setParameters;
  useEffect(() => {
    if (typeof a === 'boolean' && typeof b === 'boolean' && isBuild(build)) set?.({ a, b, build });
  }, [a, b, build, set]);
  if (!session) return null;
  const s = session.state;
  const unary = s.build === 'not';
  const title = s.build.toUpperCase();
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage title={title} description={s.gates.join(', ')} viewBox={[0,0,360,150]}>
      <Wire d={s.build === 'or' ? 'M145 36H160V65H179 M145 114H160V85H179 M309 75H329'
        : s.build === 'and' ? 'M145 75H179 M309 75H329' : 'M145 75H329'} />
      {s.gates.map((label, i) => {
        const x = i === s.gates.length - 1 && i > 0 ? 179 : 15;
        const y = s.build === 'or' && i < 2 ? 36 + 78*i : 75;
        return <g key={i}>
          <rect x={x} y={y-22} width={130} height={44} rx={12} fill="var(--tint)" stroke="currentColor"/>
          <text x={x+65} y={y+5} textAnchor="middle" fill="currentColor" fontSize={14}>{label}</text>
        </g>;
      })}
      <circle cx={340} cy={75} r={11} fill={s.ma > 1 ? 'var(--accent)' : 'none'} stroke="currentColor"/>
    </Stage>
    <strong aria-live="polite">{title} · Y = {+s.y} · LED {s.ma.toFixed(2)} mA</strong>
    <p>{unary ? (vi ? 'Hai chân cùng nối với A. B không tham gia.' : 'Both pins take A. B is unused.')
      : (vi ? 'Chọn một hàng để đặt đầu vào.' : 'Select a row to set the inputs.')}</p>
    {s.rows.map(r => <button key={String(+r.a)+Number(r.b)} type="button" className={button}
      style={{ margin: 3, border: r.a === s.a && (unary || r.b === s.b) ? '2px solid currentColor' : undefined }}
      aria-pressed={r.a === s.a && (unary || r.b === s.b)}
      onClick={() => onParametersChange(unary ? { a: r.a } : { a: r.a, b: r.b })}>
      A {+r.a} {unary ? '' : 'B '+Number(r.b)} → Y {+r.y}
    </button>)}
  </figure>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { accepts, createModel } from '../model';
import { Battery, Wire, Resistor } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function LessonView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  useEffect(() => {
    if (accepts(parameters)) set?.(parameters);
  }, [parameters, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const format = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const { params, connected, lit, current, returnColumn } = session.state;
  const inside = params.view === 'inside';
  const end = returnColumn === 12 ? 230 : 264;
  const title = vi ? 'Bảng cắm thử' : 'Breadboard';
  const reading = (lit ? (vi ? 'Đèn sáng' : 'LED on') : (vi ? 'Đèn tắt' : 'LED off'))
    + ' · ' + format(current * 1000) + ' mA';
  const hint = !connected ? (vi ? 'Hai thanh nguồn chưa có đường nối.' : 'No path joins the rails.')
    : lit ? (vi ? 'Đèn nối hai cột 12 và 13.' : 'The LED bridges columns 12 and 13.')
    : (vi ? 'Kẹp 12 nối tắt hai chân đèn.' : 'Clip 12 bypasses the LED.');
  const next = !connected ? 'loop' : lit ? 'mistake' : 'battery';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0, 0, 360, 220]} title={title} description={reading + '. ' + hint}
      style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <Battery x={30} y={110} rotation={90} />
        <text x={30} y={70}>3 V</text>
        <Wire d="M30 86V24H340" stroke="#db5353" strokeWidth={inside ? 8 : 3} />
        <Wire d="M30 134V196H340" stroke="#4388dc" strokeWidth={inside ? 8 : 3} />
        <text x={15} y={30}>+</text><text x={15} y={201}>−</text>
        {Array.from({ length: 8 }, (_, i) => <g key={i} transform={'translate(' + (60 + i * 34) + ' 0)'}>
          <rect x={-10} y={68} width={20} height={98} rx={8}
            fill={inside ? '#ba904c' : 'var(--tint)'} />
          <text y={184}>{7 + i}</text>
          {[24, 77, 97, 117, 137, 157, 196].map(y =>
            <circle key={y} cy={y} r={4} stroke="currentColor" fill="var(--surface)" />)}
        </g>)}
        {connected && <>
          <Wire d={'M94 24V77 M94 97H138 M186 97H230 M' + end + ' 157V196'} strokeWidth={3} />
          <Resistor x={162} y={97} /><text x={162} y={58}>220 Ω</text>
          <Wire d={'M230 117L294 102 M294 132L' + end + ' 137'} strokeWidth={3} />
          <circle cx={294} cy={117} r={16} fill={lit ? '#fa4343' : 'var(--surface)'} stroke="currentColor" />
          <text x={297} y={57}>LED</text>
          <text x={214} y={14}>+</text>
        </>}
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
        onClick={() => onParametersChange({ wiring: next })}>{vi ? 'Đổi cách mắc' : 'Next wiring'}</button>
      <strong aria-live="polite">{reading}</strong>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{hint}</figcaption>
  </figure>;
}

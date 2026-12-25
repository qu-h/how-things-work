'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Ground, OpAmp, LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Transfer } from './transfer';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const prompts: Record<string, string[]> = {
  read: ["Đọc điện áp ở hai chân vào.","Read both input voltages."],
  swap: ["Đổi chỗ hai mức và quan sát đèn.","Swap the inputs and watch the LED."],
  threshold: ["Thanh màu biểu thị V+, vạch đứng đánh dấu V−.","The bar shows V+ and the vertical mark shows V−."],
};

export default function View({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { va, vb } = parameters;
  useEffect(() => {
    if (typeof va === 'number' && typeof vb === 'number') set?.({ va, vb });
  }, [set, va, vb]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const v = (n: number) => f(n) + ' V';
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';
  const lit = s.current > 0.001;
  const status = lit ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const reading = ['V+ ' + v(s.plus), 'V− ' + v(s.minus), 'Vout ' + v(s.output), status, f(s.current * 1000) + ' mA'].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 360, 190]} title={vi ? 'So sánh điện áp bằng op-amp' : 'An op-amp compares'}
      description={reading} style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <Wire d="M84 48H112V72H132 M84 132H112V108H132 M228 90H240 M288 90H316V106" />
        <g transform="translate(180 90) scale(2)"><OpAmp /></g>
        <Resistor x={264} y={90} />
        <LED x={316} y={130} rotation={90} glow={lit ? 0.85 : 0} glowColor="#ef4444" />
        <Ground x={316} y={154} />
        <text x={48} y={53}>V− {v(s.minus)}</text>
        <text x={48} y={137}>V+ {v(s.plus)}</text>
        <text x={264} y={70}>220 Ω</text>
        <text x={267} y={130} fill="var(--accent)">{v(s.output)}</text>
        <rect x={20} y={163} width={250} height={7} rx={3} fill="var(--tint)" />
        <rect x={20} y={163} width={s.inputs.va * 2.5} height={7} fill="var(--accent)" />
        <path d={'M' + (20 + s.inputs.vb * 2.5) + ' 156v21'} stroke="currentColor" strokeWidth={3} />
      </g>
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      <button type="button" className={button} onClick={() => onParametersChange({ va: s.inputs.vb, vb: s.inputs.va })}>
        {vi ? 'Đổi chỗ hai đầu vào' : 'Swap inputs'}
      </button>
      <button type="button" className={button} onClick={() => onParametersChange({ va: s.inputs.vb })}>
        {vi ? 'Đặt hai mức bằng nhau' : 'Match inputs'}
      </button>
    </div>
    {s.failed && <p role="alert">{vi ? 'Mạch chưa hội tụ. Giữ số đo trước.' : 'No convergence. Showing prior readings.'}</p>}
    <Transfer points={s.curve} x={s.plus} output={s.output} axis="V+ / V" locale={locale} reading={reading} />
    <figcaption aria-live="polite" style={{ textAlign: 'center', marginTop: 12 }}>{reading}</figcaption>
  </figure>;
}

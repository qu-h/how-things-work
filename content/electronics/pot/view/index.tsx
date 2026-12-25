'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPotModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Potentiometer } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function PotView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createPotModel);
  const set = session?.setParameters;
  const { pot } = parameters;
  useEffect(() => {
    if (typeof pot === 'number') set?.({ pot });
  }, [set, pot]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const summary = `${s.pot}% · ${format(s.resistance)} Ω + 220 Ω · ${format(s.current * 1000)} mA`;
  const turn = (event: React.PointerEvent<SVGGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.08) return;
    const angle = Math.atan2(x, -y) * 180 / Math.PI;
    onParametersChange({ pot: Math.max(0, Math.min(100, Math.round((angle + 135) / 2.7))) });
  };
  const prompt = stepId === 'limit' ? (vi ? 'Ở 100%, điện trở nào còn hạn dòng?' : 'At 100%, what still limits current?')
    : stepId === 'dim' ? (vi ? 'Xoay về 0% và đọc dòng điện.' : 'Turn to 0% and read the current.')
    : (vi ? 'Kéo quanh núm hoặc dùng thanh trượt để chỉnh biến trở.' : 'Drag around the knob or use the slider.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <Stage viewBox={[0, 0, 340, 218]} title={vi ? 'Biến trở nối tiếp đèn LED' : 'Variable resistor in series with an LED'}
      description={summary} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Battery x={42} y={120} rotation={90} />
      <Wire d="M42 96V54H88 M112 30V20H206 M254 20H294V96 M294 144V194H42V144" />
      <Potentiometer x={112} y={54} />
      <circle cx={136} cy={54} r={3} stroke="currentColor" fill="var(--surface)" />
      <Resistor x={230} y={20} />
      <LED x={294} y={120} rotation={90} glow={s.glow} glowColor="#ef4444" />
      <g textAnchor="middle" fill="currentColor" fontSize={13}>
        <text x={18} y={125}>3 V</text><text x={230} y={45}>220 Ω</text>
        <text x={112} y={76}>{format(s.resistance)} Ω</text>
        <text x={294} y={162}>LED</text>
        <g transform="translate(170 135)" style={{ touchAction: 'none', cursor: 'grab' }}
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); turn(event); }}
          onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) turn(event); }}>
          <circle r={44} fill="var(--tint)" stroke="var(--accent)" strokeWidth={2} />
          <path d="M0 -38V-24" transform={`rotate(${s.pot * 2.7 - 135})`} stroke="var(--accent)" strokeWidth={5} />
          <text y={5} fontWeight={700}>{s.pot}%</text>
        </g>
        <text x={112} y={175}>0</text><text x={228} y={175}>100</text>
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {[0, 50, 100].map(value => <button type="button" className={button} key={value}
        aria-pressed={value === s.pot} onClick={() => onParametersChange({ pot: value })}>{value}%</button>)}
    </div>
    <p aria-live="polite"><strong>{summary}</strong></p>
    <figcaption>{vi ? 'Vòng tròn nhỏ là chân để hở. Xoay theo chiều kim đồng hồ làm đèn sáng hơn.'
      : 'The small open circle marks the unused end. Turn clockwise to brighten the LED.'}</figcaption>
  </figure>;
}

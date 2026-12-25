'use client';

import { useEffect, useState, type PointerEvent } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPushButtonModel } from '../model';
import { Battery, Resistor, Switch, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function PushButtonView({ parameters, locale, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createPushButtonModel);
  const set = session?.setParameters;
  const power = parameters.power === true;
  const [held, hold] = useState(false);
  useEffect(() => { set?.({ power, pressed: held }); }, [set, power, held]);
  useEffect(() => {
    const release = () => hold(false);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    return () => {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
    };
  }, []);
  if (!session) return null;
  const vi = locale === 'vi';
  const { pressed, red } = session.state;
  const lit = red > 0.01;
  const reading = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(red) + ' mA';
  const status = [
    pressed ? (vi ? 'Đang nhấn' : 'Pressed') : (vi ? 'Đã nhả' : 'Released'),
    lit ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off'), reading,
  ].join(' · ');
  const press = {
    style: { touchAction: 'none', userSelect: 'none', cursor: 'pointer' } as const,
    onPointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      hold(true);
    },
    onPointerUp: () => hold(false),
    onPointerCancel: () => hold(false),
    onLostPointerCapture: () => hold(false),
  };
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'hold' ? (vi ? 'Nhấn giữ và đọc dòng điện.' : 'Hold and read the current.')
      : stepId === 'release' ? (vi ? 'Nhả nút. Nguồn còn bật không?' : 'Release. Is the supply still on?')
      : (vi ? 'Bật nguồn 3 V và tìm khe hở.' : 'Turn on the 3 V supply and find the gap.')}</p>
    <Stage viewBox={[0,0,340,193]} title={vi ? 'Nút nhấn thường hở' : 'Normally open button'}
      description={status} style={{ display: 'block', maxWidth: 530, margin: 'auto' }}>
      <Wire d="M42 88V56H78 M126 56H179 M227 56H292V88 M292 136V166H42V136"
        flowSpeed={lit ? 40 : 0} flowColor="var(--accent)" />
      <g onClick={() => onParametersChange({ power: !power })} style={{ cursor: 'pointer' }}>
        <rect x={8} y={82} width={68} height={60} fill="transparent" />
        <Battery x={42} y={112} rotation={90} />
      </g>
      <Resistor x={102} y={56} />
      <g {...press}>
        <rect x={163} y={3} width={80} height={80} fill="transparent" />
        <rect x={181} y={pressed ? 32 : 15} width={44} height={15} rx={5} fill="var(--accent)" />
        <Switch x={203} y={56} closed={pressed} />
      </g>
      <LED x={292} y={112} rotation={90} glow={lit ? 0.9 : 0} glowColor="#ef4444" />
      <g fill="currentColor" textAnchor="middle" fontSize={14}>
        <text x={102} y={35}>220 Ω</text><text x={83} y={117}>{power ? 3 : 0} V</text>
        <text x={172} y={117} fontWeight={700}>{reading}</text>
        <text x={246} y={117}>{vi ? 'Đỏ' : 'Red'}</text>
      </g>
    </Stage>
    <div style={{ textAlign: 'center' }}>
      <button type="button" {...press} aria-pressed={pressed}
        className="min-h-11 rounded-lg bg-[var(--tint)] px-4 py-2 text-[var(--accent)]"
        onBlur={() => hold(false)}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(true); } }}
        onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') hold(false); }}>
        {vi ? 'Nhấn giữ' : 'Press and hold'}
      </button>
      <p aria-live="polite">{status}</p>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{vi
      ? 'Chạm vào pin để bật hoặc tắt nguồn. Giữ nút trên hình hoặc giữ phím cách khi chọn nút bên dưới.'
      : 'Tap the battery to switch power. Hold the button in the diagram or focus the control below it and hold Space.'}</figcaption>
  </figure>;
}

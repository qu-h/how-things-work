'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';
import { code, createServoModel } from '@htw/simulation-engine/models/arduino-servo';
import { CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';

export default function Servo({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createServoModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { from, to, wait } = parameters;
  useEffect(() => {
    update?.({ from: Number(from), to: Number(to), wait: Number(wait) });
  }, [from, to, wait, update]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || s.period / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>{stepId === 'signal' ? (vi ? 'D9 gửi xung điều khiển. Dây nguồn và GND đi riêng.' : 'D9 sends pulses. Power and ground are separate.')
      : stepId === 'sweep' ? (vi ? 'Theo dõi kim khi đảo chiều.' : 'Watch the needle reverse.')
      : (vi ? 'Đổi thời gian chờ và so sánh chu kỳ.' : 'Change the delay and compare periods.')}</p>
    <svg viewBox="0 0 320 155" style={{ width: '100%', maxHeight: 220 }} role="img"
      aria-label={vi ? 'Kim chỉ góc đặt của servo' : 'Servo command dial'}>
      <path d="M40 130A120 120 0 0 1 280 130" stroke="var(--line)" strokeWidth="8" fill="none"/>
      {[0, 30, 60, 90, 120, 150, 180].map(a => <g key={a} transform={`rotate(${a} 160 130)`}>
        <path d="M35 130h12" stroke="currentColor"/>
        <text transform={`rotate(${-a} 67 130)`} x="67" y="134" fill="currentColor" textAnchor="middle">{a}°</text>
      </g>)}
      {!steady && <path d="M160 130H48" transform={`rotate(${s.angle} 160 130)`} stroke="var(--accent)" strokeWidth="5"/>}
      <circle cx="160" cy="130" r="9" fill="currentColor"/>
    </svg>
    {steady && <p>{vi ? 'Tạm dừng để xem kim.' : 'Pause to inspect the needle.'}</p>}
    <figcaption>{s.ms} ms · D9 {s.pulse} µs · {s.angle}° · {s.low}–{s.high}° · {vi ? 'Chu kỳ' : 'Period'} {s.period} ms</figcaption>
    <button type="button" onClick={() => onParametersChange({ from: 30, to: 90 })}>
      {vi ? 'Quét từ 30° đến 90°' : 'Sweep from 30° to 90°'}
    </button>
    <SketchControls session={session} locale={locale}/>
    <CodePanel code={code(s)} line={steady ? 0 : session.isPlaying
      ? (s.line < 12 ? 8 : 12) : s.line}/>
  </figure>;
}

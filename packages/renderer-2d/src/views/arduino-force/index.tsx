'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { createModel, defaults, sketchCode } from '@htw/simulation-engine/models/arduino-force';
import { Breadboard, CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { ohms, weight, bell, hold } = parameters;
  useEffect(() => {
    update?.({ ...defaults,
      ohms: (ohms ?? defaults.ohms) as string,
      weight: (weight ?? defaults.weight) as string,
      bell: (bell ?? defaults.bell) as number,
      hold: (hold ?? defaults.hold) as number,
    });
  }, [update, ohms, weight, bell, hold]);
  if (!session) return null;
  const vi = locale === 'vi';
  const s = session.state;
  const settings = { ohms: s.ohms, weight: s.weight, bell: s.bell, hold: s.hold };
  const steady = session.isPlaying && (reduced || 20 / session.speed < 350);
  const pressAt = Math.ceil(s.ms / 20) * 20;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <figcaption>{s.ms} ms · A0 = {s.raw} · {vi ? 'Đỉnh' : 'Peak'} {s.best} · D9 = {s.angle}°</figcaption>
    <svg viewBox="0 0 240 130" aria-hidden="true" style={{ width: '100%', maxWidth: 340 }}>
      <path d="M20 110 A100 100 0 0 1 220 110" fill="none" stroke="var(--line)" strokeWidth="12"/>
      <path d="M14 110 H32" stroke="currentColor" strokeWidth="4" transform={`rotate(${180 * s.bell / 1023} 120 110)`}/>
      <path d="M120 110 H24" stroke="var(--accent)" strokeWidth="5" transform={`rotate(${s.angle} 120 110)`}/>
      <circle cx="120" cy="110" r="7" fill="currentColor"/>
    </svg>
    <p>D8 · {vi ? 'Số lần báo chuông' : 'Bell count'} {s.rings}
      {s.ringing && (vi ? ' · Đang báo' : ' · Ringing')}</p>
    <button type="button" onClick={() => update?.({ ...settings, press: s.press + pressAt + ',' })}>
      {vi ? 'Nhấn mạnh 200 ms' : 'Press hard for 200 ms'}
    </button>
    <p>{vi ? 'Vạch trên cung là ngưỡng chuông. Chạy để xem kim trở về.' :
      'The arc mark is the bell threshold. Run to see the needle return.'}</p>
    <SketchControls locale={locale} session={{ ...session, reset: () => {
      session.reset();
      session.setParameters({ ...settings, press: '' });
    } }}/>
    <UnoBoardSvg led={s.led}/>
    <Breadboard part="sensor" pin="A0" label={vi ? 'Cảm biến lực' : 'Force sensor'} value={s.raw / 1023}/>
    <SerialMonitor label={vi ? 'Theo dõi cổng nối tiếp' : 'Serial Monitor'} lines={s.serial}/>
    <CodePanel code={sketchCode(s)} line={steady ? 0 : s.line}/>
  </figure>;
}

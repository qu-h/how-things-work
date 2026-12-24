'use client';

import { useEffect, useState } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { createModel, defaults, code } from '@htw/simulation-engine/models/arduino-piano';
import { CodePanel, SketchControls, UnoBoardSvg, Breadboard, SerialMonitor } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { tune, octave, names } = parameters;
  const [key, setKey] = useState(-1);
  const release = (i: number) => setKey(current => current === i ? -1 : current);
  useEffect(() => {
    update?.({ tune, octave, names, key } as typeof defaults);
  }, [update, tune, octave, names, key]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && s.tune !== 'off' && (reduced || 400 / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <Breadboard part="buzzer" pin="D10" label={vi ? 'Còi thụ động D10' : 'D10 passive buzzer'}
      value={steady ? 0 : s.hz / 1047}/>
    <p>{vi ? 'Giữ phím để nối với GND. Chọn chế độ thủ công để tự thử.' : 'Hold a key to ground its pin. Choose manual mode to try it.'}</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(46px,1fr))' }}>
      {s.labels.map((label, i) => {
        const active = !steady && s.playing === i;
        return <button key={i} type="button" disabled={s.tune !== 'off'} aria-pressed={active}
          style={{ minHeight: 80, touchAction: 'none', color: 'var(--ink)', background: active ? 'var(--tint)' : 'var(--surface)' }}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setKey(i); }}
          onLostPointerCapture={() => release(i)} onPointerUp={() => release(i)} onPointerCancel={() => release(i)}
          onKeyDown={e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); setKey(i); } }}
          onKeyUp={() => release(i)} onBlur={() => release(i)}>
          {label}<br/>D{i + 2}
        </button>;
      })}
    </div>
    <figcaption>{s.ms} ms · {s.playing < 0 ? 'D2–D9 HIGH' : 'D' + (s.playing + 2) + ' LOW'} · D10 · {s.hz} Hz</figcaption>
    <SerialMonitor lines={s.serial} label={vi ? 'Theo dõi cổng nối tiếp' : 'Serial Monitor'}/>
    <SketchControls locale={locale} session={session}/>
    <CodePanel code={code(s)} line={session.isPlaying && s.tune !== 'off' ? 0 : s.line}/>
  </figure>;
}

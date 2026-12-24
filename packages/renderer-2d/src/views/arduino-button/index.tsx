'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { Breadboard, CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { buttonCode, createButtonModel, type ButtonParameters } from '@htw/simulation-engine/models/arduino-button';

export default function ButtonView({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createButtonModel, { dt: UNO_TICK_MS / 1000 });
  const update = session?.setParameters;
  const { mode, color } = parameters;
  const current = session?.state;
  useEffect(() => {
    if (current && (current.mode !== mode || current.color !== color)) {
      update?.({ mode, color, edges: current.edges } as ButtonParameters);
    }
  }, [update, mode, color, current]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  // Recorded edges can be only 50 ms apart. Show live levels as text during replay.
  const replaying = session.isPlaying && s.edges !== s.past;
  const change = (down: boolean) => {
    if (s.down === down) return;
    const tick = session.position + 1;
    session.reset();
    session.setParameters({ mode: s.mode, color: s.color, edges: s.past ? s.past + ',' + tick : String(tick) });
    session.seek(tick);
    if (session.isPlaying) session.play();
  };
  const reset = () => {
    session.reset();
    session.setParameters({ mode: s.mode, color: s.color, edges: '' });
  };
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={replaying ? null : s.led}/>
    <p>5 V → {vi ? 'nút nhấn' : 'button'} → D2 → 10 kΩ → GND</p>
    <button type="button" style={{ touchAction: 'none', minHeight: 48 }}
      onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); change(true); }}
      onPointerUp={() => change(false)} onPointerCancel={() => change(false)}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); change(true); } }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') change(false); }}
      onBlur={() => change(false)}>{vi ? 'Nhấn giữ D2' : 'Hold D2'}</button>{' '}
    <button type="button" aria-pressed={s.down} onClick={() => change(!s.down)}>
      {s.down ? (vi ? 'Thả nút' : 'Release') : (vi ? 'Nhấn nút' : 'Press')}
    </button>
    <Breadboard part="LED" pin="D13" label="D13 → 220 Ω → LED → GND" value={Number(!replaying && s.led)} color={s.fill}/>
    {replaying && <p>{vi ? 'Tạm dừng để xem đèn khi phát lại.' : 'Pause replay to inspect the LED.'}</p>}
    <figcaption>{s.ms} ms · D2 {s.down ? 'HIGH' : 'LOW'} · D13 {s.led ? 'HIGH' : 'LOW'}</figcaption>
    <SketchControls locale={locale} session={{ ...session, reset }}/>
    <CodePanel code={buttonCode(s.mode)} line={replaying ? 0 : s.line}/>
  </figure>;
}

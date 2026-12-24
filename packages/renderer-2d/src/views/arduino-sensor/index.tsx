'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { code, createModel, type Parameters } from '@htw/simulation-engine/models/arduino-sensor';
import { Breadboard, CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

const next = { car: 'box', box: 'ball', ball: 'wall', wall: 'car' };
const targets = { car: ['Ô tô', 'Car'], box: ['Hộp', 'Box'], ball: ['Bóng', 'Ball'], wall: ['Tường', 'Wall'] };

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { obstacle, gap, sweep, interval } = parameters;
  useEffect(() => {
    update?.({ obstacle, gap, sweep, interval } as Parameters);
  }, [update, obstacle, gap, sweep, interval]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || s.interval / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>5 V → VCC · GND · D9 → Trig · Echo → D10</p>
    <Breadboard part="sensor" pin="D9/10" label="HC-SR04" value={steady ? 0 : s.distance / 50}/>
    <button type="button" style={{ minHeight: 44, background: 'var(--tint)', color: 'var(--accent)' }}
      onClick={() => onParametersChange({ obstacle: next[s.obstacle] })}>
      {vi ? 'Đổi vật cản' : 'Swap obstacle'}
    </button>
    <p>{targets[s.obstacle][vi ? 0 : 1]} · {s.distance.toFixed(1)} cm</p>
    <input type="range" min={5} max={50} value={session.isPlaying && reduced ? s.gap : Math.round(s.distance)}
      aria-label={vi ? 'Vị trí vật cản' : 'Target position'}
      style={{ width: '100%', accentColor: 'var(--accent)', height: 44 }}
      onChange={event => onParametersChange({ gap: Number(event.target.value), sweep: false })}/>
    <figcaption>{s.ms} ms · Echo {s.echoUs} µs · {s.echoUs ? s.cm + ' cm' : vi ? 'Mất tín hiệu' : 'No echo'}</figcaption>
    <SketchControls locale={locale} session={session}/>
    {steady && <p>{vi ? 'Tạm dừng để xem dòng lệnh.' : 'Pause to inspect the active line.'}</p>}
    <CodePanel code={code(s)} line={steady ? 0 : s.line}/>
    <SerialMonitor lines={s.serial} label={vi ? 'Cổng nối tiếp' : 'Serial monitor'}/>
  </figure>;
}

'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { code, createModel, type Parameters } from '@htw/simulation-engine/models/arduino-light';
import { Breadboard, CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { dist, lamp, threshold } = parameters;
  useEffect(() => {
    update?.({ dist, lamp, threshold } as Parameters);
  }, [update, dist, lamp, threshold]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || 100 / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>5 V → LDR → A0 → 10 kΩ → GND</p>
    <Breadboard part="LDR" pin="A0" label="LDR · A0 · 10 kΩ" ohms={10000} value={s.raw / 1023}/>
    <button type="button" style={{ minHeight: 44, background: 'var(--tint)', color: 'var(--accent)' }}
      aria-pressed={s.lamp} onClick={() => onParametersChange({ lamp: !s.lamp })}>
      {vi ? 'Bật/tắt đèn bàn' : 'Toggle lamp'}
    </button>
    <Breadboard part="LED" pin="D9" label="D9 → 220 Ω → LED → GND" value={Number(s.lit)}/>
    <figcaption>{s.ms} ms · {s.dist} cm · {s.resistance.toFixed(2)} kΩ · A0 {s.volts.toFixed(3)} V · ADC {s.raw} · D9 {s.lit ? 'HIGH' : 'LOW'}</figcaption>
    <SketchControls locale={locale} session={session}/>
    {steady && <p>{vi ? 'Tạm dừng để xem dòng lệnh.' : 'Pause to inspect the active line.'}</p>}
    <CodePanel code={code(s)} line={steady ? 0 : s.line}/>
    <SerialMonitor lines={s.serial} label={vi ? 'Cổng nối tiếp' : 'Serial monitor'}/>
  </figure>;
}

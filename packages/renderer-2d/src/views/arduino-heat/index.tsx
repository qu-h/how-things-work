'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { code, createModel, type Parameters } from '@htw/simulation-engine/models/arduino-heat';
import { Breadboard, CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { dist, dryer, threshold, fan } = parameters;
  useEffect(() => {
    update?.({ dist, dryer, threshold, fan } as Parameters);
  }, [update, dist, dryer, threshold, fan]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || 200 / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>5 V → TMP36 → A0 · GND · D6 → 1 kΩ → TIP120</p>
    <Breadboard part="sensor" pin="A0" label="TMP36 · A0" value={s.raw / 1023}/>
    <button type="button" style={{ minHeight: 44, background: 'var(--tint)', color: 'var(--accent)' }}
      aria-pressed={s.dryer} onClick={() => onParametersChange({ dryer: !s.dryer })}>
      {vi ? 'Bật/tắt máy sấy' : 'Toggle dryer'}
    </button>
    <p>{vi ? 'Quạt qua transistor' : 'Transistor-driven fan'} · D6 PWM {s.pwm}/255</p>
    <meter min={0} max={255} value={s.pwm} aria-label={vi ? 'Công suất điều khiển quạt' : 'Fan drive'}/>
    <figcaption>{s.ms} ms · {vi ? 'Mẫu A0' : 'A0 sample'} {s.volts.toFixed(3)} V · ADC {s.raw} · {s.measured.toFixed(2)} °C</figcaption>
    <SketchControls locale={locale} session={session}/>
    {steady && <p>{vi ? 'Tạm dừng để xem dòng lệnh.' : 'Pause to inspect the active line.'}</p>}
    <CodePanel code={code(s)} line={steady ? 0 : s.line}/>
    <SerialMonitor lines={s.serial} label={vi ? 'Cổng nối tiếp' : 'Serial monitor'}/>
  </figure>;
}

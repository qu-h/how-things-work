'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { createModel, defaults, code } from '@htw/simulation-engine/models/arduino-motor';
import { CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { top, step } = parameters;

  useEffect(() => {
    update?.({ top, step } as typeof defaults);
  }, [update, top, step]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && reduced;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>D6 → 1 kΩ → TIP120 · {vi ? 'Cực phát' : 'Emitter'} → GND</p>
    <p>5 V → {vi ? 'Động cơ một chiều' : 'DC motor'} → {vi ? 'Cực góp' : 'Collector'} ·
      {vi ? ' Điốt bảo vệ mắc song song, cực âm về 5 V.' : ' Parallel flyback diode, cathode to 5 V.'}</p>
    <meter style={{ width: '100%' }} aria-label="PWM" min={0} max={255} value={steady ? s.top : s.pwm}/>
    {steady && <p>{vi ? 'Thanh chỉ giới hạn. Tạm dừng để xem từng mức.' : 'Bar shows limit. Pause to inspect each level.'}</p>}
    <figcaption>{s.ms} ms · D6 PWM {s.pwm}/255 · {(100 * s.duty).toFixed(1)}% ·
      {' '}{s.phase === 'ramp' ? (vi ? 'Tăng dần' : 'Ramp') : s.phase === 'hold' ? (vi ? 'Giữ' : 'Hold') : (vi ? 'Ngắt' : 'Off')}
    </figcaption>
    <SketchControls locale={locale} session={session}/>
    <CodePanel code={code(s)} line={session.isPlaying ? 0 : s.line}/>
  </figure>;
}

'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { createModel, defaults, code } from '@htw/simulation-engine/models/arduino-sound';
import { CodePanel, SketchControls, UnoBoardSvg, Breadboard } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { melody, note, volume } = parameters;

  useEffect(() => {
    update?.({ melody, note, volume } as typeof defaults);
  }, [update, melody, note, volume]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || 50 / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <Breadboard part="buzzer" pin="D8" label={vi ? 'Còi thụ động từ D8 đến GND' : 'Passive buzzer from D8 to GND'}
      value={steady || s.hz ? s.volume / 100 : 0}/>
    {steady && <p>{vi ? 'Tạm dừng để xem trạng thái còi và dòng mã.' : 'Pause to inspect the buzzer and code line.'}</p>}
    <figcaption>{s.ms} ms · D8 · {s.hz} Hz · {vi ? 'Vị trí' : 'Position'} {s.position || '—'}
      {' · '}{vi ? 'Khoảng cách hai lần phát' : 'Onset interval'} {s.interval} ms</figcaption>
    <p>{vi ? 'Mô phỏng không âm thanh. Mức hiển thị' : 'Silent simulation. Display level'} {s.volume}%</p>
    <SketchControls locale={locale} session={session}/>
    <CodePanel code={code(s)} line={steady ? 0 : s.line}/>
  </figure>;
}

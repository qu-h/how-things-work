'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { createModel, defaults, sketchCode } from '@htw/simulation-engine/models/arduino-plant';
import { Breadboard, CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function View({ locale, parameters }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { thirsty, soggy, dry, wet, sun } = parameters;
  useEffect(() => {
    update?.({ ...defaults,
      thirsty: (thirsty ?? defaults.thirsty) as number,
      soggy: (soggy ?? defaults.soggy) as number,
      dry: (dry ?? defaults.dry) as number,
      wet: (wet ?? defaults.wet) as number,
      sun: (sun ?? defaults.sun) as string,
    });
  }, [update, thirsty, soggy, dry, wet, sun]);
  if (!session) return null;
  const vi = locale === 'vi';
  const s = session.state;
  const settings = { thirsty: s.thirsty, soggy: s.soggy, dry: s.dry, wet: s.wet, sun: s.sun };
  const steady = session.isPlaying && (reduced || 500 / session.speed < 350);
  const message = s.moisture === null ? (vi ? 'Chọn hai mốc khác nhau' : 'Choose distinct endpoints')
    : s.moisture < s.thirsty ? (vi ? 'Cần tưới!' : 'Water me!')
    : s.moisture > s.soggy ? (vi ? 'Quá ướt!' : 'Too wet!') : (vi ? 'Vừa đủ' : 'Happy :)');
  const next = s.ms - s.ms % 500 + 500;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <figcaption>{s.ms} ms · A0 = {s.raw} · OLED 0x3C · SDA A4 / SCL A5</figcaption>
    <div style={{ background: 'var(--tint)', padding: 16, borderRadius: 12 }}>
      <strong>{s.moisture === null ? '—' : s.moisture + '%'} · {message}</strong>
      <div style={{ background: 'var(--line)', marginTop: 8 }}>
        <div style={{ background: 'var(--accent)', height: 12, width: (s.moisture ?? 0) + '%' }}/>
      </div>
    </div>
    <button type="button" onClick={() => update?.({ ...settings, water: s.water + next + ',' })}>
      {vi ? 'Tưới một lần' : 'Water once'}
    </button>
    <p>{vi ? 'Số lần tưới chờ tại' : 'Water doses queued at'} {next} ms · {s.water.split(',').filter(t => Number(t) === next).length}</p>
    <SketchControls locale={locale} session={{ ...session, reset: () => {
      session.reset();
      session.setParameters({ ...settings, water: '' });
    } }}/>
    <UnoBoardSvg led={s.led}/>
    <Breadboard part="sensor" pin="A0" label={vi ? 'Cảm biến độ ẩm đất' : 'Soil moisture sensor'} value={s.raw / 1023}/>
    <SerialMonitor label={vi ? 'Theo dõi cổng nối tiếp' : 'Serial Monitor'} lines={s.serial}/>
    <CodePanel code={sketchCode(s)} line={steady ? 0 : s.line}/>
  </figure>;
}

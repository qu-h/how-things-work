'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { blinkCode, createBlinkModel, type BlinkParameters } from '@htw/simulation-engine/models/arduino-blink';
import { Breadboard, CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function BlinkView({ locale, parameters, stepId }: LessonViewProps) {
  const session = useSimulation(createBlinkModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { color, on, off, ohms } = parameters;
  useEffect(() => {
    update?.({ color, on, off, ohms } as BlinkParameters);
  }, [update, color, on, off, ohms]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const steady = session.isPlaying && (reduced || s.period / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'timing' ? (vi ? 'Đổi hai khoảng chờ và theo dõi D13.' : 'Change both delays and watch D13.')
      : stepId === 'current' ? (vi ? 'So sánh dòng khi D13 ở mức HIGH.' : 'Compare currents while D13 is HIGH.')
      : (vi ? 'Lần theo đường từ D13 qua điện trở và LED về GND.' : 'Trace D13 through the resistor and LED to GND.')}</p>
    <UnoBoardSvg led={steady ? null : s.led}/>
    <Breadboard part="LED" pin="D13" label={vi ? 'D13 qua điện trở và LED về GND' : 'D13 through resistor and LED to GND'}
      value={steady ? 0 : s.brightness} color={s.fill} ohms={Number(s.ohms)}/>
    {steady && <p>{vi ? 'Đã ẩn nhấp nháy. Tạm dừng để xem đèn.' : 'Flashing hidden. Pause to inspect LEDs.'}</p>}
    <figcaption>{s.ms} ms · D13 {s.led ? 'HIGH' : 'LOW'} · LED {s.mA.toLocaleString(locale, {maximumFractionDigits: 2})} mA
      {' · '}{vi ? 'Chu kỳ' : 'Period'} {s.period} ms</figcaption>
    <SketchControls locale={locale} session={session}/>
    <CodePanel code={blinkCode(s)} line={steady ? 0 : s.line}/>
  </figure>;
}

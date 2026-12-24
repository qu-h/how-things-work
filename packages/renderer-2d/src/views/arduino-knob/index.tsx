'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { Breadboard, CodePanel, SketchControls, SerialMonitor, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { createKnobModel, knobCode, type KnobParameters } from '@htw/simulation-engine/models/arduino-knob';

export default function KnobView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createKnobModel, { dt: UNO_TICK_MS / 1000 });
  const update = session?.setParameters;
  const { pot, color } = parameters;
  useEffect(() => {
    update?.({ pot, color } as KnobParameters);
  }, [update, pot, color]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <Breadboard part="pot" pin="A0" value={s.adc / 1023}
      label={vi ? 'Con chạy của biến trở nối A0' : 'Potentiometer wiper to A0'}/>
    <label>{vi ? 'Xoay núm A0' : 'Turn A0'}
      <input type="range" min={0} max={1023} value={s.adc} style={{ width: '100%' }}
        onChange={e => onParametersChange({ pot: e.currentTarget.valueAsNumber })}/>
    </label>
    <Breadboard part="LED" pin="D9" label="D9 → 220 Ω → LED → GND" value={s.brightness} color={s.fill}/>
    <figcaption>{s.ms} ms · A0 {s.volts.toLocaleString(locale, { maximumFractionDigits: 3 })} V
      {' · '}ADC {s.adc} → D9 PWM {s.pwm}/255 ({Math.round(100 * s.brightness)}%)</figcaption>
    <SketchControls session={session} locale={locale}/>
    <CodePanel code={knobCode} line={s.line}/>
    <SerialMonitor lines={s.serial} label={vi ? 'Dữ liệu nối tiếp' : 'Serial monitor'}/>
  </figure>;
}

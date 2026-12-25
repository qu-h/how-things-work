'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createNightLightModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, LDR, Transistor } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { button, Trace } from '../../ldr-meter/view/panel';

export default function NightLight({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createNightLightModel);
  const set = session?.setParameters;
  const { light, power } = parameters;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (set && typeof light === 'number' && typeof power === 'boolean') setFailed(!set({ light, power }).ok);
  }, [set, light, power]);
  if (!session) return null;
  const vi = locale === 'vi';
  const s = session.state;
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const toggle = () => onParametersChange({ power: !s.power });
  const shade = () => onParametersChange({ light: s.light > 50 ? 20 : 80 });
  const status = s.milliamps >= 0.01 ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const reading = [status, fmt.format(s.milliamps) + ' mA', vi ? 'Cực gốc' : 'Base',
    fmt.format(s.volts) + ' V', fmt.format(s.microamps) + ' µA'].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'shade' ? (vi ? 'Che cảm biến và quan sát dòng cực gốc.' : 'Shade the sensor and watch base current.')
      : stepId === 'threshold' ? (vi ? 'Thử lần lượt 52% và 51%.' : 'Try 52%, then 51%.')
      : (vi ? 'Giữ nguồn bật và đặt ánh sáng ở 80%.' : 'Keep power on and set light to 80%.')}</p>
    <Stage viewBox={[0,0,350,218]} title={vi ? 'Đèn đêm tự động' : 'Automatic night light'} description={reading}
      style={{ display: 'block', maxWidth: 510, margin: 'auto' }}>
      <Wire d="M44 82V12H286V22 M286 70V78 M286 126V132 M286 180V204H44V130 M144 12V44 M144 92V156H250" />
      <g onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect x={20} y={80} width={48} height={52} fill="transparent" />
        <Battery x={44} y={106} rotation={90} />
      </g>
      <Resistor x={144} y={68} rotation={90} />
      <Resistor x={286} y={46} rotation={90} />
      <LED x={286} y={102} rotation={90} glow={s.glow} glowColor="#f44747" />
      <Transistor kind="npn" x={274} y={156} />
      <circle cx={144} cy={156} r={4} fill="currentColor" />
      <g onClick={shade} style={{ cursor: 'pointer' }}>
        <circle cx={144} cy={180} r={22} fill="#ffbd35" opacity={s.light / 140} />
        <LDR x={144} y={180} rotation={90} />
      </g>
      <g fontSize={14} fill="currentColor" textAnchor="middle">
        <text x={82} y={111}>{s.power ? 3 : 0} V</text>
        <text x={191} y={73}>100 kΩ</text><text x={241} y={51}>330 Ω</text>
        <text x={212} y={144}>{fmt.format(s.volts)} V</text>
        <text x={76} y={185}>{s.light}%</text><text x={232} y={189}>{fmt.format(s.ohms / 1000)} kΩ</text>
        <text x={232} y={107}>LED</text><text x={321} y={161}>NPN</text>
      </g>
    </Stage>
    <button type="button" className={button} onClick={toggle}>{s.power ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}</button>{' '}
    <button type="button" className={button} onClick={shade}>{s.light > 50 ? (vi ? 'Che cảm biến' : 'Shade sensor') : (vi ? 'Chiếu sáng' : 'Shine light')}</button>
    {failed && <p role="alert">{vi ? 'Không giải được mạch. Đang giữ số đo trước.' : 'Solve failed. Showing the previous reading.'}</p>}
    <figcaption aria-live="polite">{reading}</figcaption>
    <Trace vi={vi} value={s.milliamps} label={vi ? 'Dòng LED (mA)' : 'LED current (mA)'} />
  </figure>;
}

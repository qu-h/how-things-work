'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createThermistorModel } from '../model';
import { Battery, MeterLabel, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Thermistor } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { button, Trace } from '../../ldr-meter/view/panel';

export default function ThermistorView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createThermistorModel);
  const set = session?.setParameters;
  const power = parameters.power;
  const [holding, hold] = useState(false);
  const [temperature, change] = useState(25);
  useEffect(() => {
    const target = holding ? 35 : 25;
    if (temperature === target) return;
    const timer = window.setTimeout(() => change(t => t + (holding ? 0.5 : -0.5)), holding ? 150 : 250);
    return () => window.clearTimeout(timer);
  }, [holding, temperature]);
  useEffect(() => {
    if (typeof power === 'boolean') set?.({ temperature, power });
  }, [temperature, power, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const s = session.state;
  const toggle = () => onParametersChange({ power: !s.power });
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const volts = fmt.format(s.volts);
  const reading = fmt.format(s.temperature) + ' °C · ' + fmt.format(s.ohms / 1000) + ' kΩ · ' + volts + ' V';
  const touch = {
    onPointerDown(event: React.PointerEvent<Element>) {
      event.currentTarget.setPointerCapture(event.pointerId);
      hold(true);
    },
    onLostPointerCapture: () => hold(false),
    onPointerCancel: () => hold(false),
    onPointerUp: () => hold(false),
    style: { touchAction: 'none', cursor: 'pointer', userSelect: 'none' } as const,
  };
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'warm' ? (vi ? 'Giữ cảm biến đến 35 °C.' : 'Hold the sensor until it reaches 35 °C.')
      : stepId === 'cool' ? (vi ? 'Thả tay và theo dõi điện áp giảm.' : 'Release and watch the voltage fall.')
      : (vi ? 'Bật nguồn và đọc điện áp ở 25 °C.' : 'Power on and read the voltage at 25 °C.')}</p>
    <Stage viewBox={[0,0,340,206]} title={vi ? 'Mạch chia áp dùng nhiệt điện trở' : 'Thermistor divider'}
      description={reading} style={{ display: 'block', maxWidth: 500, margin: 'auto' }}>
      <Wire d="M42 79V14H146V32 M146 80V126 M146 174V192H42V127 M146 103H278V124 M278 170V192H146" />
      <g onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect x={18} y={78} width={48} height={50} fill="transparent" />
        <Battery x={42} y={103} rotation={90} />
      </g>
      <g {...touch}>
        <circle cx={146} cy={56} r={27} fill="var(--tint)" />
        <circle cx={146} cy={56} r={27} fill="#f97b36" opacity={(s.temperature - 25) / 14} />
        <Thermistor x={146} y={56} rotation={90} />
      </g>
      <circle cx={146} cy={103} r={4} fill="currentColor" />
      <Resistor x={146} y={150} rotation={90} />
      <rect x={226} y={124} width={104} height={46} rx={8} stroke="currentColor" fill="var(--tint)" />
      <g textAnchor="middle" fontSize={15} fill="currentColor">
        <text x={82} y={108}>{s.power ? 3 : 0} V</text>
        <text x={243} y={49}>NTC · {fmt.format(s.temperature)} °C</text>
        <MeterLabel x={243} y={73} value={fmt.format(s.ohms / 1000)} unit="kΩ" />
        <text x={190} y={155}>10 kΩ</text>
        <MeterLabel x={278} y={152} value={volts} unit="V" fontWeight={700} />
      </g>
    </Stage>
    <button type="button" className={button} onClick={toggle}>{s.power ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}</button>{' '}
    <button type="button" className={button} {...touch} aria-pressed={holding}
      onBlur={() => hold(false)}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') hold(true); }}
      onKeyUp={() => hold(false)}>{vi ? 'Giữ để làm ấm' : 'Hold to warm'}</button>
    <figcaption aria-live="polite">{reading}</figcaption>
    <Trace vi={vi} label={vi ? 'Điện áp (V)' : 'Voltage (V)'} value={s.volts} />
  </figure>;
}

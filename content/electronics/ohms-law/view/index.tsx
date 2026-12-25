'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createOhmModel } from '../model';
import { Battery, MeterLabel, Resistor, Switch, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { labels } from './labels';

export default function OhmView({ locale, parameters, stepId }: LessonViewProps) {
  const session = useSimulation(createOhmModel);
  const setParameters = session?.setParameters;
  const { voltage, resistance, closed } = parameters;
  useEffect(() => {
    if (typeof voltage === 'number' && typeof resistance === 'number' && typeof closed === 'boolean') {
      setParameters?.({ voltage, resistance, closed });
    }
  }, [setParameters, voltage, resistance, closed]);

  if (!session) return null;
  const state = session.state;
  const text = labels[locale];
  const prompt = text.steps[stepId as keyof typeof text.steps] ?? text.steps.intro;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
  const current = format.format(state.current * 1000) + ' mA';
  const power = format.format(state.power) + ' W';
  const status = state.closed ? text.closed : text.open;
  const description = [state.voltage + ' V', state.resistance + ' Ω', status, current, power].join(', ');

  return (
    <figure style={{ margin: 0, color: 'var(--ink)' }}>
      <p>{prompt}</p>
      <p>{locale === 'vi' ? 'Vôn (V) đo độ chênh điện thế · Ampe (A) đo dòng điện · Ôm (Ω) đo mức cản dòng'
        : 'Volts (V) measure the push · Amperes (A) measure flow · Ohms (Ω) measure resistance'}</p>
      <label style={{ display: 'grid' }}>
        {locale === 'vi' ? 'Dòng điện so với 24 V ở cùng điện trở' : 'Current relative to 24 V at the same resistance'}
        <meter style={{ width: '100%' }} min={0} max={24 / state.resistance} value={state.current} />
      </label>
      <Stage title={text.title} description={description} viewBox={[0, 0, 340, 168]}
        style={{ display: 'block', maxWidth: 510, margin: 'auto' }}>
        <Wire d="M64 60V36H146 M194 36H278V60 M278 108V136H64V108"
          stroke="var(--line)" strokeWidth={4} flowColor="var(--accent)"
          flowSpeed={state.current ? 12 + 32 * Math.sqrt(state.current) : 0} />
        <Battery x={64} y={84} rotation={90} />
        <Switch x={170} y={36} closed={state.closed} />
        <Resistor x={278} y={84} rotation={90} />
        <g fontSize={16}>
          <MeterLabel x={44} y={90} textAnchor="end" value={state.voltage} unit="V" />
          <MeterLabel x={260} y={90} textAnchor="end" value={state.resistance} unit="Ω" />
          <text x={170} y={160} fill="currentColor" textAnchor="middle">{status}</text>
        </g>
      </Stage>
      <div aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem',
        background: 'var(--tint)', padding: '1rem', borderRadius: 12 }}>
        <div>{text.current}<br /><strong>I = {current}</strong></div>
        <div>{text.power}<br /><strong>P = {power}</strong></div>
      </div>
      <figcaption style={{ color: 'var(--muted)' }}>{text.note}</figcaption>
    </figure>
  );
}

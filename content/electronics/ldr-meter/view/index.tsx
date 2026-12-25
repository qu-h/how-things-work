'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createLdrMeterModel } from '../model';
import { Lamp, MeterLabel, Wire } from '@htw/renderer-2d/core/circuit';
import { LDR } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { button } from './panel';

export default function LdrMeter({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createLdrMeterModel);
  const set = session?.setParameters;
  const input = parameters.light;
  useEffect(() => {
    if (typeof input === 'number') set?.({ light: input });
  }, [set, input]);
  if (!session) return null;
  const vi = locale === 'vi';
  const { light, ohms, current } = session.state;
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const value = fmt.format(ohms / 1000);
  const change = () => onParametersChange({ light: light > 0 ? Math.max(0, light - 20) : 100 });
  const title = vi ? 'Đo điện trở của quang trở' : 'Measuring the LDR';
  const reading = light + '% · ' + value + ' kΩ · ' + fmt.format(current * 1e6) + ' µA';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'dark' ? (vi ? 'Tắt đèn. Dòng thử còn bao nhiêu?' : 'Turn off the lamp. How much test current remains?')
      : stepId === 'compare' ? (vi ? 'So sánh số đo ở 50% và 100%.' : 'Compare 50% with 100%.')
      : (vi ? 'Chạm vào đèn để giảm độ sáng từng nấc.' : 'Tap the lamp to dim it in steps.')}</p>
    <Stage title={title} description={reading} viewBox={[0, 0, 330, 186]}
      style={{ display: 'block', maxWidth: 500, margin: 'auto' }}>
      <path d="M217 35L176 115H288L247 35Z" fill="#f6b932" opacity={light / 160} />
      <g onClick={change} style={{ cursor: 'pointer' }}>
        <circle cx={232} cy={34} r={28} fill="var(--tint)" />
        <Lamp x={232} y={34} lit={light > 0} />
      </g>
      <Wire d="M55 100V79H161V126H208 M256 126H294V165H55V150" />
      <LDR x={232} y={126} />
      <rect x={8} y={100} width={131} height={50} rx={8} fill="var(--tint)" stroke="currentColor" />
      <g textAnchor="middle" fill="currentColor" fontSize={15}>
        <text x={109} y={40}>{light}%</text>
        <text x={232} y={157}>LDR</text>
        <MeterLabel x={73} y={131} value={value} unit="kΩ" fontWeight={700} />
      </g>
    </Stage>
    <button type="button" className={button} onClick={change}>{light ? (vi ? 'Giảm độ sáng' : 'Dim lamp') : (vi ? 'Bật sáng tối đa' : 'Full brightness')}</button>
    <figcaption aria-live="polite"><strong>{reading}</strong><br />
      {vi ? 'Đồng hồ đặt điện áp thử 1 V lên hai chân cảm biến.' : 'The meter applies 1 V across the sensor.'}</figcaption>
  </figure>;
}

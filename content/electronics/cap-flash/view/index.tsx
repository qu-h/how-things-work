'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createFlashModel, sizes } from '../model';
import { dt, lastStep } from '../../cap-tank/model';
import { Battery, Capacitor, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Panel } from '../../cap-tank/view/panel';

export default function FlashView({ locale, parameters, stepId }: LessonViewProps) {
  const session = useSimulation(createFlashModel, { dt, lastStep });
  const set = session?.setParameters;
  const reset = session?.reset;
  const size = parameters.size;
  useEffect(() => {
    if ((size === 'small' || size === 'large') && set?.({ size }).ok) reset?.();
  }, [size, set, reset]);
  if (!session) return null;
  const vi = locale === 'vi';
  const { current, parameters: p } = session.state;
  const status = current < 0.1 ? (vi ? 'Đèn tắt' : 'Dark')
    : current < 3 ? (vi ? 'Sáng yếu' : 'Dim') : (vi ? 'Sáng mạnh' : 'Bright');
  const hint = stepId === 'fade' ? (vi ? 'So sánh dòng điện sau 1 giây và 5 giây.' : 'Compare current at 1 s and 5 s.')
    : stepId === 'repeat' ? (vi ? 'Xả tụ rồi bật nguồn lần nữa.' : 'Discharge and power on again.')
    : (vi ? 'Tiến một bước để bắt được lúc đèn lóe sáng.' : 'Step forward once to catch the flash.');
  return <figure className="grid gap-2 text-[var(--ink)]">
    <figcaption>{hint}</figcaption>
    <Stage viewBox={[0,0,340,154]} title={vi ? 'Đèn LED nối tiếp tụ điện' : 'LED in series with a capacitor'}
      description={hint + ' ' + status} style={{ maxWidth: 510, margin: 'auto' }}>
      <Wire d="M44 63V42H86 M134 42H181 M229 42H291V63 M291 111V132H44V111" />
      <Battery x={44} y={87} rotation={90} />
      <Resistor x={110} y={42} />
      <LED x={205} y={42} glowColor="#ef4444" glow={current < 0.1 ? 0 : Math.sqrt(current / 11)} />
      <Capacitor x={291} y={87} rotation={90} />
      <g fill="currentColor" textAnchor="middle" fontSize={14}>
        <text x={110} y={23}>100 Ω</text><text x={19} y={91}>3 V</text>
        <text x={237} y={93}>{sizes[p.size]} µF</text>
        <text x={124} y={93} fontWeight={700}>{status}</text>
      </g>
    </Stage>
    <Panel session={session} vi={vi} mode="flash" />
  </figure>;
}

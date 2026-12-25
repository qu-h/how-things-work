'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createComparatorModel, nightLight } from '../model';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Stage } from '@htw/renderer-2d/core/stage';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Diagram } from './diagram';

const curve = [0, 33, 34, 100].map(x => [x, nightLight(x).output] as const);

export default function ComparatorView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createComparatorModel);
  const set = session?.setParameters;
  const { light } = parameters;
  useEffect(() => {
    if (typeof light === 'number') set?.({ light });
  }, [light, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const change = () => onParametersChange({ light: session.state.light > 33 ? 10 : 60 });
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Diagram reading={session.state} vi={vi} feedback={false} change={change} />
    <Stage viewBox={[0,0,300,100]} title={vi ? 'Đặc tuyến chuyển mạch' : 'Switching curve'}
      description={vi ? 'Đầu ra giảm từ 3 V xuống 0 V giữa 33% và 34%.' : 'Output falls from 3 V to 0 V between 33% and 34%.'}
      style={{ maxWidth: 440, display: 'block', margin: 'auto' }}>
      <CurveChart points={curve} height={100} xLabel={vi ? 'Độ sáng (%)' : 'Brightness (%)'}
        yLabel={vi ? 'Đầu ra (V)' : 'Output (V)'} />
      <circle cx={8 + 2.84 * session.state.light} cy={session.state.lit ? 22 : 78} r={4} fill="currentColor" />
    </Stage>
    <figcaption>{stepId === 'reference' ? (vi ? 'Vì sao V+ luôn bằng 1,5 V?' : 'Why does V+ stay at 1.5 V?')
      : stepId === 'dim' ? (vi ? 'Chạm vào đèn bàn để giảm ánh sáng.' : 'Tap the desk lamp to dim it.')
      : (vi ? 'So sánh đầu ra ở 33% và 34%.' : 'Compare the output at 33% and 34%.')}</figcaption>
  </figure>;
}

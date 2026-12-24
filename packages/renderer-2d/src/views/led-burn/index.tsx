'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createBurnModel, limits } from '@htw/simulation-engine/models/led-burn';
import { useSimulation } from '../../core/use-simulation';
import { Diagram, button } from '../led-polarity/diagram';

const prompts: Record<string, [string, string]> = {
  limit: ['So sánh 220 Ω với 100 Ω.', 'Compare 220 Ω with 100 Ω.'],
  edge: ['Thử 47 Ω. Dòng điện có vượt 20 mA?', 'Try 47 Ω. Does current exceed 20 mA?'],
  link: ['Chỉ trong mô phỏng, thử dây nối rồi xem sau một giây.', 'In simulation only, try a wire and inspect after one second.'],
};

export default function BurnView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createBurnModel);
  const set = session?.setParameters;
  const { ohms, after } = parameters;
  useEffect(() => {
    if (typeof ohms === 'string' && typeof after === 'boolean') set?.({ ohms, after });
  }, [set, ohms, after]);
  if (!session) return null;
  const { state } = session;
  const vi = locale === 'vi';
  const change = () => onParametersChange({ ohms: limits[(limits.indexOf(state.params.ohms) + 1) % limits.length]!, after: false });
  const label = state.params.after ? '1 s' : '0 s';
  return <Diagram chart state={state} vi={vi} change={change} label={label}
    prompt={prompts[stepId]?.[vi ? 0 : 1] ?? ''}>
    <button className={button} type="button" onClick={change}>{vi ? 'Đổi điện trở' : 'Next resistance'}</button>
    <button className={button} type="button" onClick={() => onParametersChange({ after: !state.params.after })}>
      {state.params.after ? (vi ? 'Thay LED' : 'New LED') : (vi ? 'Xem sau 1 giây' : 'Show after 1 second')}
    </button>
    {state.ma > 20 && <strong role="status">{vi ? 'Vượt 20 mA' : 'Above 20 mA'}</strong>}
  </Diagram>;
}

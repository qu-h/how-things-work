'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPolarityModel } from '@htw/simulation-engine/models/led-polarity';
import { useSimulation } from '../../core/use-simulation';
import { Diagram, button } from './diagram';

const prompts: Record<string, [string, string]> = {
  pins: ['Tìm chân A gần cực dương.', 'Locate A near the positive terminal.'],
  flip: ['Đảo LED. Điện áp A−K đổi dấu thế nào?', 'Flip the LED. What happens to the sign of A−K?'],
  restore: ['Đảo lại và so sánh dòng điện.', 'Flip back and compare the current.'],
};

export default function PolarityView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createPolarityModel);
  const set = session?.setParameters;
  const { flip } = parameters;
  useEffect(() => {
    if (typeof flip === 'string') set?.({ flip });
  }, [set, flip]);
  if (!session) return null;
  const { state } = session;
  const vi = locale === 'vi';
  const change = () => onParametersChange({ flip: state.reverse ? 'forward' : 'reverse' });
  const label = state.reverse ? (vi ? 'Mắc ngược' : 'Reverse') : (vi ? 'Mắc thuận' : 'Forward');
  return <Diagram state={state} vi={vi} change={change} label={label}
    prompt={prompts[stepId]?.[vi ? 0 : 1] ?? ''}>
    <button className={button} type="button" onClick={change}>{vi ? 'Đảo chiều LED' : 'Flip LED'}</button>
  </Diagram>;
}

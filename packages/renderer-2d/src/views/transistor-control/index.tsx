'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createControlModel } from '@htw/simulation-engine/models/transistor-control';
import { Lab, button } from './lab';

export default function Control(props: LessonViewProps) {
  const pot = Number(props.parameters.pot ?? 50);
  const turn = () => props.onParametersChange({ pot: pot >= 100 ? 0 : Math.min(100, pot + 10) });
  return <Lab {...props} mode="control" factory={createControlModel} setting={pot} change={turn}>
    <button className={button} type="button" onClick={turn}>
      {props.locale === 'vi' ? 'Xoay biến trở' : 'Turn knob'} · {pot}%
    </button>
  </Lab>;
}

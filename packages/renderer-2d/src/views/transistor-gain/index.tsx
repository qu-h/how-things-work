'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createGainModel, resistors } from '@htw/simulation-engine/models/transistor-gain';
import { Lab, button } from '../transistor-control/lab';

export default function Gain(props: LessonViewProps) {
  const rb = Number(props.parameters.rb ?? 220);
  const change = () => props.onParametersChange({ rb: String(resistors[(resistors.indexOf(rb) + 1) % resistors.length]) });
  return <Lab {...props} mode="gain" factory={createGainModel} setting={rb} change={change}>
    <button type="button" className={button} onClick={change}>
      {props.locale === 'vi' ? 'Đổi điện trở cực gốc' : 'Change base resistor'} · {rb} kΩ
    </button>
  </Lab>;
}

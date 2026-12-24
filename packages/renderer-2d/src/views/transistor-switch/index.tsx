'use client';

import { useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createSwitchModel } from '@htw/simulation-engine/models/transistor-switch';
import { Lab, button } from '../transistor-control/lab';

export default function CurrentSwitch(props: LessonViewProps) {
  const [held, hold] = useState(false);
  const release = () => hold(false);
  return <Lab {...props} mode="switch" factory={createSwitchModel} setting={Number(held)}>
    <button type="button" className={button} aria-pressed={held} style={{ touchAction: 'none', userSelect: 'none' }}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        hold(true);
      }}
      onPointerUp={release} onLostPointerCapture={release} onPointerCancel={release} onBlur={release}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          hold(true);
        }
      }}
      onKeyUp={event => { if (event.key === ' ' || event.key === 'Enter') release(); }}>
      {props.locale === 'vi' ? 'Nhấn giữ để cấp dòng' : 'Hold to drive the base'}
    </button>
  </Lab>;
}

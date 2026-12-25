'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createAstableModel, oscillation } from '../model';
import { TimerView } from '../../monostable/view';

export default function AstableView(props: LessonViewProps) {
  return <TimerView {...props} factory={createAstableModel} calculate={oscillation} />;
}

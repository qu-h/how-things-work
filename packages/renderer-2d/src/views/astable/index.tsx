'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createAstableModel, oscillation } from '@htw/simulation-engine/models/astable';
import { TimerView } from '../monostable';

export default function AstableView(props: LessonViewProps) {
  return <TimerView {...props} factory={createAstableModel} calculate={oscillation} />;
}

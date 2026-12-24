'use client';

import { useState } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { boardCode, createBoardModel } from '@htw/simulation-engine/models/arduino-board';
import { useSimulation } from '../../core/use-simulation';
import { BoardExplorer, CodePanel, SketchControls, UnoBoardSvg, type BoardPart } from '../../core/arduino';

export default function BoardView({ locale, stepId }: LessonViewProps) {
  const session = useSimulation(createBoardModel, { dt: UNO_TICK_MS / 1000 });
  const [selected, select] = useState<BoardPart>('USB');
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'run' ? (vi ? 'Chạy rồi quan sát L ở dòng 6.' : 'Run and watch L at line 6.')
      : stepId === 'reset' ? (vi ? 'Đặt lại và tìm dòng setup đầu tiên.' : 'Reset and find the first setup instruction.')
      : (vi ? 'Chọn một bộ phận để xem chức năng.' : 'Select a part to explore its function.')}</p>
    <UnoBoardSvg led={s.led} transfer={s.transfer} selected={selected} select={select}/>
    <BoardExplorer locale={locale} selected={selected} select={select}/>
    <figcaption>{s.ms} ms · D13 {s.led ? 'HIGH' : 'LOW'} · L {s.led ? (vi ? 'sáng' : 'on') : (vi ? 'tắt' : 'off')}</figcaption>
    <SketchControls locale={locale} session={session}/>
    <CodePanel code={boardCode} line={s.line}/>
  </figure>;
}

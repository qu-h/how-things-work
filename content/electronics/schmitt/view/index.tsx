'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createSchmittModel, lastStep } from '../model';
import { PlaybackControls } from '@htw/ui';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Stage } from '@htw/renderer-2d/core/stage';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Diagram } from '../../comparator/view/diagram';

const labels = {
  vi: { group: 'Điều khiển', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một mẫu',
    forward: 'Tiến một mẫu', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Previous sample',
    forward: 'Next sample', reset: 'Reset', speed: 'Speed' },
};

export default function SchmittView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createSchmittModel, { dt: 0.5, lastStep });
  const set = session?.setParameters;
  const { light, rf } = parameters;
  useEffect(() => {
    if (typeof light === 'number' && typeof rf === 'boolean') set?.({ light, rf });
  }, [light, rf, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const { state, position } = session;
  const end = position === lastStep;
  const points = state.trace.flatMap((v, i, values) => [
    [i, values[i - 1] ?? v] as const, [i, v] as const,
  ]);
  const switches = state.trace.filter((v, i, a) => i > 0 && v !== a[i - 1]).length;
  const summary = (vi ? 'Số lần chuyển mức' : 'Transitions') + ' · ' + switches;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Diagram reading={state} vi={vi} feedback={state.rf}
      change={() => onParametersChange({ light: state.light > 33 ? 10 : 60 })} />
    <Stage viewBox={[0,0,300,100]} title={vi ? 'Lịch sử đầu ra' : 'Output history'} description={summary}
      style={{ display: 'block', maxWidth: 440, margin: 'auto' }}>
      <CurveChart points={points} height={100} xLabel={(vi ? 'Mẫu ' : 'Sample ') + position}
        yLabel={vi ? 'Đầu ra (V)' : 'Output (V)'} />
    </Stage>
    <figcaption>{summary} · {stepId === 'memory'
      ? (vi ? 'Trở về 33% từ hai phía.' : 'Return to 33% from both directions.')
      : (vi ? 'Đặt lại rồi phát ở 33% để so sánh hai cấu hình.' : 'Reset and play at 33% to compare both configurations.')}</figcaption>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => {
        if (!play) return session.pause();
        if (end) session.reset();
        session.play();
      }}
      onSpeedChange={session.setSpeed} onReset={session.reset} onStepBack={session.stepBack}
      onStepForward={session.stepForward} canStepBack={position > session.firstStep} canStepForward={!end} />
  </figure>;
}

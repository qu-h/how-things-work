import { useSimulation, type SimulationSession } from '@htw/renderer-2d';
import type { LessonViewProps, StepBasedModel } from '@htw/simulation-engine';
import { PlaybackControls } from '@htw/ui';

/** Pass a stable factory for a fresh initialized model. lastStep is inclusive.
 * Returns null until mounted. Mirror shell parameters via session.setParameters
 * and pass session.position to GraphRenderer or SequenceDiagram.
 */
export function useStepTimeline<P, S, T>(
  factory: () => StepBasedModel<P, S, T>, lastStep: number, dt = 1,
) {
  const session = useSimulation(factory, { lastStep, dt });
  return session && { ...session, lastStep };
}

export interface StepTimelineProps {
  session: Pick<SimulationSession<unknown, unknown>,
    'firstStep' | 'position' | 'isPlaying' | 'speed' | 'play' | 'pause' |
    'setSpeed' | 'reset' | 'stepBack' | 'stepForward' | 'seek' | 'replay'
  > & { lastStep: number };
  locale: LessonViewProps['locale'];
}

/** Render once per mounted useStepTimeline session. Seeking pauses playback.
 * After a parameter edit the earliest available step is the new baseline.
 */
export function StepTimeline({ session: s, locale }: StepTimelineProps) {
  const vi = locale === 'vi';
  const end = s.position === s.lastStep;
  const label = vi ? 'Bước' : 'Step';
  return (
    <div>
      <PlaybackControls playing={s.isPlaying} speed={s.speed}
        onPlayingChange={playing => playing ? (end ? s.replay() : s.play()) : s.pause()}
        onSpeedChange={s.setSpeed} onReset={s.reset}
        onStepBack={s.stepBack} onStepForward={s.stepForward}
        canStepBack={s.position > s.firstStep} canStepForward={!end}
        labels={vi ? {
          group: 'Điều khiển mô phỏng', play: end ? 'Phát lại' : 'Phát', pause: 'Tạm dừng',
          reset: 'Đặt lại', back: 'Bước trước', forward: 'Bước tiếp theo', speed: 'Tốc độ',
        } : {
          group: 'Simulation controls', play: end ? 'Replay' : 'Play', pause: 'Pause',
          reset: 'Reset', back: 'Previous step', forward: 'Next step', speed: 'Speed',
        }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {label} {s.position} / {s.lastStep}
        <input type="range" aria-label={label} min={s.firstStep} max={s.lastStep}
          value={s.position} disabled={s.firstStep === s.lastStep}
          style={{ flex: 1, minWidth: 0, accentColor: 'var(--accent)' }}
          onChange={event => s.seek(event.currentTarget.valueAsNumber)} />
      </label>
    </div>
  );
}

import { Timeline, type ParameterResult, type SimulationModel, type TimelineOptions } from '@htw/simulation-engine';
import { useEffect, useRef, useState } from 'react';
import { useAnimationFrame } from './use-animation-frame';

export interface SimulationSession<Params, State> {
  readonly state: State;
  readonly firstStep: number;
  readonly position: number;
  readonly isPlaying: boolean;
  readonly speed: number;
  readonly play: () => void;
  readonly pause: () => void;
  readonly stepForward: () => void;
  readonly stepBack: () => void;
  readonly seek: (position: number) => void;
  readonly replay: () => void;
  readonly reset: () => void;
  readonly setSpeed: (speed: number) => void;
  readonly setParameters: (parameters: Params) => ParameterResult;
}

/** Supply a stable factory returning a fresh, initialized model for each mount. */
export function useSimulation<Params, State, Snapshot>(
  model: () => SimulationModel<Params, State, Snapshot>,
  { dt, lastStep }: TimelineOptions = {},
): SimulationSession<Params, State> | null {
  const [session, setSession] = useState<{
    factory: typeof model;
    dt: number | undefined;
    lastStep: number | undefined;
    view: SimulationSession<Params, State>;
  } | null>(null);
  const tick = useRef<((elapsed: number) => void) | null>(null);
  const view = session?.factory === model && session.dt === dt && session.lastStep === lastStep
    ? session.view
    : null;

  useEffect(() => {
    const instance = model();
    let timeline: Timeline<Params, State, Snapshot>;
    try {
      timeline = new Timeline(instance, { dt, lastStep });
    } catch (error) {
      instance.dispose();
      throw error;
    }

    const update = (action: () => void) => {
      action();
      publish();
    };

    const actions = {
      play: () => update(() => timeline.play()),
      pause: () => update(() => timeline.pause()),
      stepForward: () => update(() => timeline.stepForward()),
      stepBack: () => update(() => timeline.stepBack()),
      seek: (position: number) => update(() => timeline.seek(position)),
      replay: () => update(() => timeline.replay()),
      reset: () => update(() => timeline.reset()),
      setSpeed: (speed: number) => update(() => timeline.setSpeed(speed)),
      setParameters: (parameters: Params) => {
        const result = timeline.setParameters(parameters);
        if (result.ok) publish();
        return result;
      },
    };

    function publish() {
      setSession({
        factory: model,
        dt,
        lastStep,
        view: {
          ...actions,
          state: timeline.state,
          position: timeline.position,
          firstStep: timeline.firstStep,
          isPlaying: timeline.isPlaying,
          speed: timeline.speed,
        },
      });
    }

    tick.current = (elapsed) => {
      if (timeline.tick(elapsed) > 0) publish();
    };
    publish();
    return () => {
      tick.current = null;
      timeline.dispose();
    };
  }, [model, dt, lastStep]);

  // Explicit playback remains available when decorative motion is reduced.
  useAnimationFrame((elapsed) => tick.current?.(elapsed), {
    enabled: view?.isPlaying ?? false,
    respectReducedMotion: false,
  });
  return view;
}

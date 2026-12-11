import { useEffect, useEffectEvent } from 'react';
import { usePrefersReducedMotion } from './prefers-reduced-motion';

interface AnimationFrameOptions {
  readonly enabled?: boolean;
  readonly respectReducedMotion?: boolean;
}

/** Call back with elapsed seconds and the browser's timestamp in milliseconds. */
export function useAnimationFrame(
  callback: (dt: number, timestamp: number) => void,
  { enabled = true, respectReducedMotion = true }: AnimationFrameOptions = {},
): void {
  const reducedMotion = usePrefersReducedMotion();
  const running = enabled && !(respectReducedMotion && reducedMotion);
  const onFrame = useEffectEvent(callback);

  useEffect(() => {
    if (!running) return;

    let active = true;
    let previous: number | undefined;
    let frame: number;
    const animate = (timestamp: number) => {
      if (!active) return;
      const dt = previous === undefined ? 0 : (timestamp - previous) / 1_000;
      previous = timestamp;
      onFrame(dt, timestamp);
      if (active) frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
    };
  }, [running]);
}

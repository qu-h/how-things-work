"use client";

import { Select } from "./controls";
import { IconButton } from "./primitives";

const speedOptions = [
  { value: "0.25", label: "0.25×" },
  { value: "0.5", label: "0.5×" },
  { value: "1", label: "1×" },
  { value: "1.5", label: "1.5×" },
  { value: "2", label: "2×" },
];

export type PlaybackControlsProps = {
  playing: boolean;
  speed: number;
  onPlayingChange: (playing: boolean) => void;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  canStepBack?: boolean;
  canStepForward?: boolean;
  disabled?: boolean;
  labels: Record<"group" | "play" | "pause" | "reset" | "back" | "forward" | "speed", string>;
};

export function PlaybackControls({
  playing, speed, onPlayingChange, onSpeedChange, onReset, onStepBack, onStepForward,
  canStepBack = true, canStepForward = true, disabled, labels,
}: PlaybackControlsProps) {
  return (
    <div role="group" aria-label={labels.group} className="flex flex-wrap items-center gap-2">
      <IconButton label={labels.back} disabled={disabled || !canStepBack} onClick={onStepBack}>
        <span aria-hidden="true">⏮</span>
      </IconButton>
      <IconButton label={playing ? labels.pause : labels.play} variant="primary" disabled={disabled} onClick={() => onPlayingChange(!playing)}>
        <span aria-hidden="true">{playing ? "⏸" : "▶"}</span>
      </IconButton>
      <IconButton label={labels.forward} disabled={disabled || !canStepForward} onClick={onStepForward}>
        <span aria-hidden="true">⏭</span>
      </IconButton>
      <IconButton label={labels.reset} disabled={disabled} onClick={onReset}>
        <span aria-hidden="true">↺</span>
      </IconButton>
      <Select label={labels.speed} options={speedOptions} value={String(speed)} disabled={disabled} onValueChange={(value) => onSpeedChange(Number(value))} />
    </div>
  );
}

'use client';

import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { useSimulation } from '@htw/renderer-2d';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPistonModel, type Parameters, type Pose } from '@htw/simulation-engine/models/piston';
import { PlaybackControls } from '@htw/ui';
import { colors, Scene } from './scene';

const labels = {
  vi: { group: 'Điều khiển', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 1°',
    forward: 'Tiến 1°', reset: 'Đặt lại', speed: 'Tốc độ phát' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back 1°',
    forward: 'Forward 1°', reset: 'Reset', speed: 'Playback speed' },
};

function supports3D() {
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Diagram({ pose, label }: { pose: Pose; label: string }) {
  const { x, pinX, pinY, parameters: { radius, length } } = pose;
  return <svg role="img" aria-label={label} viewBox="-54 -65 270 130" width="100%">
    <circle r={radius} fill="var(--tint)" stroke="var(--line)" />
    {[-16, 16].map(y => <line key={y} x1={length - radius - 16} x2={length + radius + 16}
      y1={y} y2={y} stroke="var(--muted)" strokeWidth="2" />)}
    <rect x={x - 11} y="-13" width="22" height="26" rx="3" fill={colors[2]} />
    <line x2={pinX} y2={-pinY} stroke={colors[0]} strokeWidth="9" />
    <line x1={pinX} y1={-pinY} x2={x} stroke={colors[1]} strokeWidth="6" />
    <g stroke="var(--ink)" fill="var(--surface)">
      <circle r="3" /><circle cx={pinX} cy={-pinY} r="3" /><circle cx={x} r="3" />
    </g>
  </svg>;
}

export default function Piston({ locale, parameters }: LessonViewProps) {
  const { radius, length, rpm } = parameters as Parameters;
  const [enabled, setEnabled] = useState(supports3D);
  const lost = useCallback(() => setEnabled(false), []);
  // One tick per degree, one full cycle.
  const session = useSimulation(createPistonModel, { dt: 1 / (6 * rpm), lastStep: 360 });
  const set = session?.setParameters;
  const reset = session?.reset;
  useEffect(() => {
    if (set?.({ radius, length, rpm }).ok) reset?.();
  }, [set, reset, radius, length, rpm]);
  if (!session) return null;
  const vi = locale === 'vi';
  const parts = vi ? ['Tay quay', 'Thanh truyền', 'Pít-tông'] : ['Crank', 'Connecting rod', 'Piston'];
  const { position, state, isPlaying } = session;
  const reading = position + '° · x = ' + state.x.toFixed(2).replace('.', vi ? ',' : '.') + ' mm';
  const label = parts.join(' · ') + ' · ' + reading;
  const fallback = <><Diagram pose={state} label={label} />
    <p>{vi ? 'Sơ đồ 2D khi không có WebGL.' : '2D diagram · WebGL unavailable.'}</p></>;
  return <section className="grid min-w-0 gap-3">
    <p className="font-semibold tabular-nums">{reading}</p>
    {enabled ? <SceneBoundary fallback={fallback}>
      <Scene pose={state} vi={vi} lost={lost} label={label} />
    </SceneBoundary> : fallback}
    <ul className="flex flex-wrap gap-4">{parts.map((part, i) =>
      <li key={part}><span aria-hidden style={{ color: colors[i] }}>■ </span>{part}</li>)}</ul>
    <div className="flex flex-wrap gap-2">
      {[0, 90, 180, 270, 360].map(a => <button type="button" key={a}
        className="rounded-lg border border-[var(--line)] p-2" onClick={() => session.seek(a)}>{a}°</button>)}
    </div>
    <PlaybackControls labels={labels[locale]} playing={isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (position === 360 ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={position > 0} canStepForward={position < 360} />
  </section>;
}

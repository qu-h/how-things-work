'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSimulation } from '@htw/renderer-2d';
import type { LessonViewProps } from '@htw/simulation-engine';
import { IconButton, PlaybackControls } from '@htw/ui';
import { createFanModel, SYNC_RPM, type Parameters, type Speed } from '../model';
import type { OrbitControl } from './camera';
import { Diagram } from './diagram';
import type { SceneActions } from './live';
import { colors, focuses, parts, stepFocus, views, type Focus, type ListedPart, type PartId } from './parts';
import { Scene } from './scene';
import { Waves } from './waves';

const text = {
  vi: { group: 'Điều khiển', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một bước', forward: 'Tiến một bước',
    reset: 'Đặt lại', speed: 'Tốc độ phát', views: 'Góc nhìn', camera: 'Máy quay', parts: 'Bộ phận',
    left: 'Xoay trái', right: 'Xoay phải', up: 'Nhìn từ trên', down: 'Nhìn từ dưới', in: 'Phóng to', out: 'Thu nhỏ',
    home: 'Góc ban đầu', rotor: 'Rôto', field: 'Từ trường', rpm: 'vòng/phút', slow: 'quay chậm',
    waves: 'Dòng điện cuộn chính và cuộn phụ', flat: 'Sơ đồ 2D khi không có WebGL.' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back one step', forward: 'Forward one step',
    reset: 'Reset', speed: 'Playback speed', views: 'Views', camera: 'Camera', parts: 'Parts',
    left: 'Orbit left', right: 'Orbit right', up: 'Look from above', down: 'Look from below', in: 'Zoom in', out: 'Zoom out',
    home: 'Reset view', rotor: 'Rotor', field: 'Field', rpm: 'rpm', slow: 'slowed',
    waves: 'Main and auxiliary winding currents', flat: '2D diagram · WebGL unavailable.' },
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

const chip = 'min-h-11 rounded-lg border border-[var(--line)] px-3 py-2 aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--tint)] aria-pressed:font-semibold';

export default function ElectricFan({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const { speed, oscillate, capacitor } = parameters as Pick<Parameters, 'speed' | 'oscillate' | 'capacitor'>;
  const t = text[locale];
  const [enabled, setEnabled] = useState(supports3D);
  const lost = useCallback(() => setEnabled(false), []);
  const control = useRef<OrbitControl>(null);

  // Moving to another lesson step switches the view; the tabs override it until the next step.
  const [chosen, setChosen] = useState<{ stepId: string; focus: Focus; picked: PartId | null; solo?: boolean }>();
  const { focus, picked, solo = false } = chosen?.stepId === stepId ? chosen
    : { focus: stepFocus[stepId] ?? 'overview', picked: null };
  const pick = (part: PartId | null) => setChosen({ stepId, focus, picked: part, solo: true });
  // Operating a control explains it but keeps the rest of the fan in sight.
  const explain = (part: PartId) => setChosen({ stepId, focus, picked: part });
  const { slowdown, parts: listed } = views[focus];

  // The scene is memoized, so its click handlers stay stable and call the latest versions.
  const operate = useRef<SceneActions>(null);
  useEffect(() => {
    operate.current = {
      pickSpeed(next) { onParametersChange({ speed: next }); explain('switch'); },
      toggleSwing() { onParametersChange({ oscillate: !oscillate }); explain('clutch'); },
    };
  });
  const pickSpeed = useCallback((next: Speed) => operate.current?.pickSpeed(next), []);
  const toggleSwing = useCallback(() => operate.current?.toggleSwing(), []);

  const session = useSimulation(createFanModel);
  const set = session?.setParameters;
  const play = session?.play;
  useEffect(() => { set?.({ speed, oscillate, capacitor, slowdown }); }, [set, speed, oscillate, capacitor, slowdown]);
  useEffect(() => {
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) play?.();
  }, [play]);
  if (!session) return null;

  const { state, isPlaying } = session;
  const number = (n: number) => Math.round(n).toLocaleString(locale);
  const electrical = focus === 'circuit' || focus === 'motor';
  const reading = [
    ...(focus === 'motor' && state.voltage && capacitor ? [`${t.field} ${number(SYNC_RPM)}`] : []),
    `${t.rotor} ${number(state.rpm)} ${t.rpm}`, `${t.slow} ${slowdown}×`,
  ].join(' · ');
  const label = `${views[focus].label[locale]} · ${listed.map(id => parts[id].name[locale]).join(', ')}`;
  const fallback = <><Diagram state={state} label={label} /><p>{t.flat}</p></>;
  const camera = [
    ['←', t.left, () => control.current?.turn(-0.3, 0)], ['→', t.right, () => control.current?.turn(0.3, 0)],
    ['↑', t.up, () => control.current?.turn(0, 0.25)], ['↓', t.down, () => control.current?.turn(0, -0.25)],
    ['+', t.in, () => control.current?.zoom(1 / 1.25)], ['−', t.out, () => control.current?.zoom(1.25)],
    ['⌂', t.home, () => control.current?.reset()],
  ] as const;

  return <section className="grid min-w-0 gap-3">
    <div role="group" aria-label={t.views} className="flex flex-wrap gap-2">{focuses.map(id =>
      <button type="button" key={id} aria-pressed={id === focus} className={chip}
        onClick={() => setChosen({ stepId, focus: id, picked: null })}>{views[id].label[locale]}</button>)}</div>
    <p className="font-semibold tabular-nums">{reading}</p>
    {enabled ? <SceneBoundary fallback={fallback}>
      <Scene {...{ state, focus, picked, solo, control, label, lost, pickSpeed, toggleSwing }} onPick={pick} />
    </SceneBoundary> : fallback}
    {electrical && <Waves state={state} label={t.waves} />}
    <div role="group" aria-label={t.parts} className="flex flex-wrap gap-2">{listed.map(id =>
      <button type="button" key={id} aria-pressed={id === picked} className={chip}
        onClick={() => pick(id === picked ? null : id)}>
        <span aria-hidden className="mr-2 inline-block size-3 rounded-full border border-[var(--line)]"
          style={{ background: colors[id] }} />{parts[id].name[locale]}</button>)}</div>
    <p aria-live="polite">{picked && picked in parts && parts[picked as ListedPart].role[locale]}</p>
    <div className="flex flex-wrap justify-between gap-2">
      <PlaybackControls labels={t} playing={isPlaying} speed={session.speed}
        onPlayingChange={on => on ? session.play() : session.pause()}
        onSpeedChange={session.setSpeed} onReset={session.reset}
        onStepBack={session.stepBack} onStepForward={session.stepForward}
        canStepBack={session.position > session.firstStep} />
      {enabled && <div role="group" aria-label={t.camera} className="flex flex-wrap gap-2">{camera.map(([icon, name, run]) =>
        <IconButton key={name} label={name} onClick={run}><span aria-hidden>{icon}</span></IconButton>)}</div>}
    </div>
  </section>;
}

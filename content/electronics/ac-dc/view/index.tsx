'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { choices, createModel, isChoice, hertz, isFrequency, voltageAt } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { PlaybackControls } from '@htw/ui';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một bước',
    forward: 'Tiến một bước', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back one step',
    forward: 'Forward one step', reset: 'Reset', speed: 'Speed' },
};

const names = {
  "ac": [
    "Xoay chiều",
    "AC"
  ],
  "dc": [
    "Một chiều",
    "DC"
  ]
} as const;

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: 0.05, lastStep: 400 });
  const set = session?.setParameters;
  const reset = session?.reset;
  const { mode, freq } = parameters;
  useEffect(() => {
    if (isChoice(mode) && isFrequency(freq) && set?.({ mode, freq }).ok) reset?.();
  }, [mode, freq, set, reset]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const name = names[s.mode][vi ? 0 : 1];
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 4 });
  const next = () => onParametersChange({ mode: choices[(choices.indexOf(s.mode) + 1) % choices.length]! });
  const indicator = s.lit === 'off' ? (vi ? 'Cả hai tắt' : 'Both off')
    : s.lit === 'red' ? (vi ? 'Đỏ sáng' : 'Red on') : (vi ? 'Xanh sáng' : 'Green on');
  const reading = name + ' · ' + fmt(s.seconds) + ' s · ' + fmt(s.volts) + ' V · ' + fmt(s.current * 1000) + ' mA · ' + indicator;
  const period = s.mode === 'ac' ? 1 / hertz[s.freq] : 2;
  const points = Array.from({ length: 81 }, (_, j) =>
    [40 + j * 3.5, 186 - 12 * voltageAt(s.mode, j / 80)].join(',')).join(' ');
  const note = s.mode === 'ac'
    ? (vi ? 'Một chu kỳ kéo dài ' : 'One cycle lasts ') + fmt(period) + (vi ? ' s. Phát trong 2 giây ở tốc độ 1×.' : ' s. Shown over 2 seconds at 1×.')
    : (vi ? 'Điện áp không đổi. Tần số chỉ áp dụng cho AC.' : 'Constant voltage. Frequency applies only to AC.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <strong>{reading}</strong>
    <Stage viewBox={[0, 0, 360, 252]} title={name} description={reading + '. ' + note}
      style={{ display: 'block', maxWidth: 540, margin: 'auto' }}>
      <Wire d="M42 46V24H90 M138 24H286V58 M286 82V116H42V94 M194 24V58 M194 82V116" />
      <Resistor x={114} y={24} />
      <text x={91} y={51} fill="currentColor">150 Ω</text>
      {s.mode === 'dc' ? <Battery x={42} y={70} rotation={90} /> : <>
        <circle cx={42} cy={70} r={24} stroke="currentColor" fill="none" />
        <path d="M26 70Q34 46 42 70T58 70" fill="none" stroke="currentColor" strokeWidth={2} />
      </>}
      {(['red','green'] as const).map((color, j) => <g key={color} transform={'translate(' + (194 + 92*j) + ' 70)'}>
        <circle r={21} fill={j ? '#30c881' : '#ef544f'} opacity={s.lit === color ? 1 : 0.12} />
        <path transform={j ? 'rotate(180)' : undefined} d="M-10 -12H10L0 12Z M-12 12H12" fill="currentColor" stroke="currentColor" strokeWidth={2} />
        <text x={23} y={5} fill="currentColor" fontSize={13}>{vi ? (j ? 'Xanh' : 'Đỏ') : color}</text>
      </g>)}
      <path d="M40 140V226 M40 186H320" stroke="currentColor" fill="none" />
      <polyline points={points} stroke="var(--accent)" strokeWidth={3} fill="none" />
      <circle cx={40 + 280*s.phase} cy={186 - 12*s.volts} r={5} fill="currentColor" />
      <g fill="currentColor" fontSize={13}>
        <text x={4} y={154}>+3 V</text><text x={4} y={226}>−3 V</text>
        <text x={40} y={244}>0 s</text><text x={320} y={244} textAnchor="end">{fmt(period)} s</text>
      </g>
    </Stage>
    <figcaption>{note}</figcaption>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={next}>{vi ? 'Đổi nguồn' : 'Switch source'}</button>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (session.position === 400 ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={session.position > 0} canStepForward={session.position < 400} />
  </figure>;
}

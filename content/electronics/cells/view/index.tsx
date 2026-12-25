'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { choices, createModel, isChoice } from '../model';
import { Battery, Lamp, Wire } from '@htw/renderer-2d/core/circuit';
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
  "series": [
    "Hai pin nối tiếp",
    "Two in series"
  ],
  "one": [
    "Một pin",
    "One cell"
  ],
  "parallel": [
    "Hai pin song song",
    "Two in parallel"
  ]
} as const;

export default function View({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel, { dt: 0.1, lastStep: 200 });
  const set = session?.setParameters;
  const reset = session?.reset;
  const { cells } = parameters;
  useEffect(() => {
    if (isChoice(cells) && set?.({ cells }).ok) reset?.();
  }, [cells, set, reset]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const name = names[s.cells][vi ? 0 : 1];
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  const next = () => onParametersChange({ cells: choices[(choices.indexOf(s.cells) + 1) % choices.length]! });
  const parallel = s.cells === 'parallel';
  const series = s.cells === 'series';
  const reading = name + ' · ' + fmt(s.hours) + ' h · ' + fmt(s.volts) + ' V · ' + fmt(s.current * 1000) + ' mA';
  const note = (vi ? 'Mỗi pin cấp ' : 'Each cell supplies ') + fmt(s.perCell * 1000) + ' mA · ' +
    (vi ? 'Còn ' : 'Remaining ') + fmt(100 * s.remaining) + '% · ' + (vi ? 'Cạn sau ' : 'Empty after ') + fmt(s.lifetime) + ' h';
  const cell = (x: number, y: number) => <g>
    <Battery x={x} y={y} rotation={90} />
    <rect x={x + 18} y={y - 18} width={9} height={36} fill="var(--tint)" stroke="currentColor" />
    <rect x={x + 18} y={y + 18 - 36 * s.remaining} width={9} height={36 * s.remaining} fill="var(--accent)" />
  </g>;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <strong>{reading}</strong>
    <Stage viewBox={[0, 0, 360, 270]} title={name} description={reading + '. ' + note}
      style={{ display: 'block', maxWidth: 540, margin: 'auto' }}>
      <Wire d={series ? "M48 46V26H286V76 M286 124V174H48V154" : "M48 76V26H286V76 M286 124V174H48V124"} />
      {series ? <><Wire d="M48 94V106" />{cell(48,70)}{cell(48,130)}</> : cell(48,100)}
      {parallel && <><Wire d="M116 26V76 M116 124V174" />{cell(116,100)}</>}
      <circle cx={286} cy={100} r={26} fill="#f5b833" opacity={s.brightness} />
      <Lamp x={286} y={100} rotation={90} lit={s.current > 0} />
      <text x={180} y={91} fill="currentColor">{fmt(s.volts)} V</text>
      <text x={180} y={119} fill="currentColor">10 Ω</text>
      <path d="M48 196V246H328" stroke="currentColor" fill="none" />
      <path d={'M48 196L' + (48 + 14 * s.lifetime) + ' 246H328'}
        stroke="var(--accent)" strokeWidth={2} fill="none" />
      <circle cx={48 + 14 * s.hours} cy={246 - 50 * s.remaining} r={5} fill="currentColor" />
      <g fontSize={12} fill="currentColor" textAnchor="middle">
        <text x={21} y={201}>100%</text>
        {[0, 5, 10, 15, 20].map(h => <text key={h} x={48 + 14 * h} y={263}>{h} h</text>)}
      </g>
    </Stage>
    <figcaption>{note}</figcaption>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={next}>{vi ? 'Đổi cách mắc' : 'Next pack'}</button>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (session.position === 200 ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={session.position > 0} canStepForward={session.position < 200} />
  </figure>;
}

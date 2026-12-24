'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { createRgbModel, defaults, rgbCode, type Channels } from '@htw/simulation-engine/models/arduino-rgb';

const presets = [
  ['Tím', 'Purple', defaults],
  ['Vàng', 'Yellow', { r: 255, g: 255, b: 0 }],
  ['Trắng', 'White', { r: 255, g: 255, b: 255 }],
  ['Tắt', 'Off', { r: 0, g: 0, b: 0 }],
] as const;

export default function RgbView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createRgbModel, { dt: UNO_TICK_MS / 1000 });
  const update = session?.setParameters;
  const { r, g, b } = parameters;
  useEffect(() => {
    update?.({ r, g, b } as Channels);
  }, [update, r, g, b]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <svg viewBox="0 0 480 156" width="100%" role="img" aria-label={vi ? 'LED RGB cực âm chung' : 'Common cathode RGB LED'}
      fill="currentColor" fontSize="15">
      {s.duties.map((d, i) => <g key={i} transform={`translate(0 ${32 + i * 46})`}>
        <text x="4" y="5">D{9+i} · {'RGB'[i]} {Math.round(d*100)}%</text>
        <path d="M124 0H292" stroke="currentColor" strokeWidth="2"/>
        <rect x="154" y="-14" width="68" height="28" rx="4" fill="var(--surface)" stroke="currentColor"/>
        <text x="165" y="5">220 Ω</text>
      </g>)}
      <rect x="292" y="12" width="115" height="132" rx="50" fill={s.hex} stroke="currentColor" strokeWidth="2"/>
      <path d="M407 78H434" stroke="currentColor" strokeWidth="2"/>
      <text x="438" y="83">GND</text>
    </svg>
    <figcaption>{s.ms} ms · RGB ({s.r}, {s.g}, {s.b}) · {s.hex}</figcaption>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {presets.map(([vn, en, value]) => <button type="button" key={en}
        aria-pressed={s.r === value.r && s.g === value.g && s.b === value.b}
        onClick={() => onParametersChange({ ...value })}>{vi ? vn : en}</button>)}
      <label>{vi ? 'Chọn màu' : 'Pick colour'} <input type="color" value={s.hex}
        onChange={e => {
          const n = parseInt(e.currentTarget.value.slice(1), 16);
          onParametersChange({ r: n >> 16, g: (n >> 8) & 255, b: n & 255 });
        }}/></label>
    </div>
    <SketchControls session={session} locale={locale}/>
    <CodePanel code={rgbCode(s)} line={session.isPlaying ? 0 : s.line}/>
  </figure>;
}

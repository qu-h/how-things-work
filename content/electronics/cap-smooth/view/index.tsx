'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createSmoothModel, interval, lastStep, sizes } from '../model';
import { PlaybackControls } from '@htw/ui';
import { Capacitor, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Diode } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { usePrefersReducedMotion } from '@htw/renderer-2d/core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một bước',
    forward: 'Tiến một bước', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Step back',
    forward: 'Step forward', reset: 'Reset', speed: 'Speed' },
};

export default function SmoothView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const [slow, setSlow] = useState(true);
  const session = useSimulation(createSmoothModel, { dt: interval * (slow ? 25 : 1), lastStep });
  const set = session?.setParameters;
  const reset = session?.reset;
  const selected = parameters.capacitance;
  useEffect(() => {
    if (typeof selected === 'string' && set?.({ capacitance: selected }).ok) reset?.();
  }, [selected, set, reset]);
  const reduced = usePrefersReducedMotion();
  if (!session) return null;
  const vi = locale === 'vi';
  const { samples, step, capacitance } = session.state;
  if (!samples) return <p role="alert">{vi ? 'Không giải được mạch.' : 'Circuit did not converge.'}</p>;
  const { voltage, milliamps } = samples[step]!;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const f = format.format;
  const reading = f(step * interval * 1000) + ' ms · ' + f(voltage) + ' V · LED ' + f(milliamps) + ' mA';
  const glow = reduced && session.isPlaying ? 0 : Math.min(1, milliamps / 10);
  const next = () => onParametersChange({
    capacitance: String(sizes[(sizes.indexOf(Number(capacitance)) + 1) % sizes.length]),
  });
  const x = (i: number) => 30 + 300 * i / lastStep;
  const y = (v: number) => 260 - v * 15;
  const end = step === lastStep;
  const values = samples.slice(-100).map(p => p.voltage);
  const ripple = Math.max(...values) - Math.min(...values);
  return <figure className="grid gap-3" style={{ margin: 0, color: 'var(--ink)' }}>
    <strong className="tabular-nums">{reading}</strong>
    <Stage viewBox={[0, 0, 360, 292]} style={{ maxWidth: 540, margin: 'auto' }}
      title={vi ? 'Mạch chỉnh lưu và điện áp ra' : 'Rectifier and output voltage'} description={reading}>
      <Wire d="M40 62V30H76 M124 30H278V44 M278 92V96 M278 144H40V98" />
      <circle cx="40" cy="80" r="18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M27 80q6 -16 13 0t13 0" stroke="currentColor" fill="none" />
      <Diode x={100} y={30} />
      {capacitance !== '0' && <g>
        <Wire d="M170 30V62 M170 110V144" />
        <Capacitor x={170} y={86} rotation={90} polarised />
      </g>}
      <Resistor x={278} y={68} rotation={90} />
      <LED x={278} y={120} rotation={90} glow={glow} />
      <g fill="currentColor" fontSize="13">
        <text x="15" y="119">6 V · 50 Hz</text><text x="294" y="70">330 Ω</text>
        <text x="188" y="90">{capacitance} µF</text>
      </g>
      <path d="M30 170V260H330" stroke="currentColor" fill="none" />
      <g fill="currentColor" fontSize="12">
        <text x="3" y="174">6 V</text><text x="14" y="264">0</text>
        {[0, 1, 2, 3, 4].map(i => <text key={i} x={x(i * lastStep / 4)} y="280" textAnchor="middle">
          {f(i * 20)} ms</text>)}
      </g>
      <polyline points={samples.map((p, i) => [x(i), y(p.voltage)].join(',')).join(' ')}
        stroke="var(--accent)" strokeWidth="2" fill="none" />
      {(!reduced || !session.isPlaying) && <circle cx={x(step)} cy={y(voltage)} r="4" fill="currentColor" />}
    </Stage>
    <figcaption>{vi ? 'Độ gợn đỉnh–đỉnh trong chu kỳ cuối' : 'Peak-to-peak ripple in the last cycle'} · {f(ripple)} V</figcaption>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3" onClick={next}>
        {vi ? 'Đổi tụ' : 'Next capacitor'} · {capacitance} µF
      </button>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
        onClick={() => setSlow(!slow)}>
        {slow ? (vi ? 'Chuyển sang thời gian thực' : 'Use real time') : (vi ? 'Phát chậm 25 lần' : 'Slow down 25×')}
      </button>
    </div>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={step > 0} canStepForward={!end} />
  </figure>;
}

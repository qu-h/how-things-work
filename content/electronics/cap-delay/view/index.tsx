'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDelayModel, interval, lastStep, sizes } from '../model';
import { PlaybackControls } from '@htw/ui';
import { Capacitor, Resistor, Wire, Battery, Switch } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { usePrefersReducedMotion } from '@htw/renderer-2d/core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một bước',
    forward: 'Tiến một bước', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Step back',
    forward: 'Step forward', reset: 'Reset', speed: 'Speed' },
};

export default function DelayView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createDelayModel, { dt: interval, lastStep });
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
  const reading = f(step * interval) + ' s · ' + f(voltage) + ' V · LED ' + f(milliamps) + ' mA';
  const glow = reduced && session.isPlaying ? 0 : Math.min(1, milliamps / 6);
  const next = () => onParametersChange({
    capacitance: String(sizes[(sizes.indexOf(Number(capacitance)) + 1) % sizes.length]),
  });
  const x = (i: number) => 30 + 300 * i / lastStep;
  const y = (v: number) => 260 - v * 30;
  const end = step === lastStep;
  const below = samples.findIndex(p => p.milliamps < 1);
  return <figure className="grid gap-3" style={{ margin: 0, color: 'var(--ink)' }}>
    <strong className="tabular-nums">{reading}</strong>
    <Stage viewBox={[0, 0, 360, 292]} style={{ maxWidth: 540, margin: 'auto' }}
      title={vi ? 'Mạch hẹn giờ và điện áp tụ' : 'Timer and capacitor voltage'} description={reading}>
      <Wire d="M30 60V20H294V28 M294 76V80 M294 128V132 M294 180V184H30V108"
        transform="scale(1 0.8)" />
      <g transform="scale(1 0.8)">
        <Battery x={30} y={84} rotation={90} />
        <Wire d="M112 20V28 M112 76V114H180 M228 114H258V156 M112 114V126 M112 174V184" />
        <Switch x={112} y={52} rotation={90} closed={step === 0} />
        <Capacitor x={112} y={150} rotation={90} polarised />
        <Resistor x={204} y={114} />
        <Resistor x={294} y={52} rotation={90} />
        <LED x={294} y={104} rotation={90} glow={glow} />
        <Transistor x={282} y={156} kind="npn" />
      </g>
      <g fill="currentColor" fontSize="13">
        <text x="44" y="71">3 V</text><text x="308" y="45">150 Ω</text>
        <text x="181" y="78">10 kΩ</text><text x="133" y="125">{capacitance} µF</text>
      </g>
      <path d="M30 170V260H330" stroke="currentColor" fill="none" />
      <g fill="currentColor" fontSize="12">
        <text x="3" y="174">3 V</text><text x="14" y="264">0</text>
        {[0, 1, 2, 3, 4].map(i => <text key={i} x={x(i * lastStep / 4)} y="280" textAnchor="middle">
          {f(i * 1.5)} s</text>)}
      </g>
      <polyline points={samples.map((p, i) => [x(i), y(p.voltage)].join(',')).join(' ')}
        stroke="var(--accent)" strokeWidth="2" fill="none" />
      {(!reduced || !session.isPlaying) && <circle cx={x(step)} cy={y(voltage)} r="4" fill="currentColor" />}
    </Stage>
    <figcaption>{vi ? 'Dòng LED xuống dưới 1 mA' : 'LED current below 1 mA'} · {below < 0 ? '> 6' : f(below * interval)} s</figcaption>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3" onClick={next}>
        {vi ? 'Đổi tụ' : 'Next capacitor'} · {capacitance} µF
      </button>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
        onClick={session.replay}>
        {vi ? 'Nhấn rồi thả' : 'Press and release'}
      </button>
    </div>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={step > 0} canStepForward={!end} />
  </figure>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createRcModel, dt, timeConstant, voltageAt, volts, type Parameters } from '@htw/simulation-engine/models/rc-circuit';
import { PlaybackControls } from '@htw/ui';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 0,01 s',
    forward: 'Tiến 0,01 s', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back 0.01 s',
    forward: 'Forward 0.01 s', reset: 'Reset', speed: 'Speed' },
};

const x = (ratio: number) => 44 + 78 * ratio;
const y = (v: number) => 202 - 36 * v;

export default function RcView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const { resistance, capacitance, discharge } = parameters as Parameters;
  const lastStep = Math.round(5 * timeConstant({ resistance, capacitance, discharge }) / dt);
  const session = useSimulation(createRcModel, { dt, lastStep });
  const setParameters = session?.setParameters;
  const reset = session?.reset;
  useEffect(() => {
    if (setParameters?.({ resistance, capacitance, discharge }).ok) reset?.();
  }, [resistance, capacitance, discharge, setParameters, reset]);

  const reduced = usePrefersReducedMotion();
  if (!session) return null;
  const { state, position, isPlaying } = session;
  const { tau, seconds, voltage, parameters: p } = state;
  const vi = locale === 'vi';
  const fmt = (n: number, digits = 2) => n.toFixed(digits).replace('.', vi ? ',' : '.');
  const mode = p.discharge ? (vi ? 'Xả' : 'Discharge') : (vi ? 'Nạp' : 'Charge');
  const marker = voltageAt(p, tau);
  const points = Array.from({ length: 101 }, (_, i) =>
    [x(i / 20), y(voltageAt(p, tau * i / 20))].join(',')).join(' ');
  const reading = 't = ' + fmt(seconds) + ' s · Vc = ' + fmt(voltage, 3) + ' V';
  const atTau = 'τ = ' + fmt(tau, 1) + ' s → ' + fmt(marker, 3) + ' V (' + fmt(marker / volts * 100, 1) + '%)';
  const end = position === lastStep;

  return <section className="grid gap-3">
    <p className="font-semibold tabular-nums">{mode} · {reading}</p>
    <div>
      <span aria-hidden style={{ color: 'var(--accent)', opacity: voltage / volts, fontSize: 24 }}>●</span>
      {' '}{vi ? 'Đèn báo điện áp tụ' : 'Capacitor voltage indicator'} · {fmt(100 * voltage / volts, 1)}%
      <p>Q = {fmt(p.capacitance * voltage, 1)} µC · {p.discharge
        ? (vi ? 'Tụ cấp điện qua R' : 'Capacitor supplies R')
        : (vi ? 'Nguồn nạp tụ qua R' : 'Source charges through R')}</p>
      <button type="button" className="rounded-lg bg-[var(--tint)] p-2"
        onClick={() => onParametersChange({ discharge: !p.discharge })}>
        {p.discharge ? (vi ? 'Nạp lại từ 0 V' : 'Recharge from 0 V')
          : (vi ? 'Ngắt nguồn và xả từ 5 V' : 'Disconnect and discharge from 5 V')}
      </button>
    </div>
    <svg viewBox="0 0 466 246" width="100%" role="img" aria-label={
      (vi ? 'Điện áp tụ theo thời gian' : 'Capacitor voltage over time') +
      ' · ' + mode + ' · ' + atTau + ' · ' + reading
    } fill="currentColor" fontSize="15">
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i}>
        <path d={`M44 ${y(i)}H434 M${x(i)} 22V202`} stroke="var(--line)" fill="none" />
        <text x="31" y={y(i) + 5} textAnchor="end">{i}</text>
        <text x={x(i)} y="223" textAnchor="middle">{fmt(i * tau, 1)}</text>
      </g>)}
      <text x="8" y="14">V</text>
      <text x="239" y="242" textAnchor="middle">t (s)</text>
      <polyline points={points} stroke="var(--accent)" strokeWidth="3" fill="none" />
      <path d={`M44 ${y(marker)}H122V202`} stroke="currentColor" strokeDasharray="5 4" fill="none" />
      <circle cx="122" cy={y(marker)} r="5" stroke="currentColor" fill="var(--surface)" />
      <text x="108" y={y(marker) - 10}>τ</text>
      {(!reduced || !isPlaying) && <circle cx={x(seconds / tau)} cy={y(voltage)}
        r="6" stroke="var(--surface)" strokeWidth="2" fill="var(--focus)" />}
    </svg>
    <button type="button" className="rounded-lg bg-[var(--tint)] p-2 text-[var(--accent)]"
      onClick={() => session.seek(Math.round(tau / dt))}>
      {vi ? 'Đến mốc ' : 'Go to '}{atTau}
    </button>
    <PlaybackControls labels={labels[locale]} playing={isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={position > 0} canStepForward={!end} />
  </section>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createMonostableModel, dt, pulse } from '../model';
import { PlaybackControls } from '@htw/ui';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { usePrefersReducedMotion } from '@htw/renderer-2d/core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 0,01 s',
    forward: 'Tiến 0,01 s', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back 0.01 s',
    forward: 'Forward 0.01 s', reset: 'Reset', speed: 'Speed' },
};

type Props = LessonViewProps & { factory: typeof createMonostableModel; calculate: typeof pulse };

export function TimerView({ locale, parameters, factory, calculate, onParametersChange }: Props) {
  const r = Number(parameters.r);
  const c = Number(parameters.c);
  const second = Number(parameters.second ?? 0);
  const lastStep = 1 + Math.ceil(calculate({ r, c, second }).span / dt);
  const session = useSimulation(factory, { dt, lastStep });
  const set = session?.setParameters;
  const reset = session?.reset;
  useEffect(() => {
    if (set?.({ r, c, second }).ok) reset?.();
  }, [r, c, second, set, reset]);
  const reduced = usePrefersReducedMotion();
  if (!session) return null;
  const { state, position, isPlaying } = session;
  const { voltage, on, seconds, high, low, span, trace } = state;
  const vi = locale === 'vi';
  const fmt = (n: number) => n.toFixed(3).replace('.', vi ? ',' : '.');
  const period = high + low;
  const end = position === lastStep;
  const status = on ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const reading = status + ' · t = ' + fmt(Math.max(0, seconds)) + ' s · Vc = ' + fmt(voltage) + ' V';
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]';
  const y = (v: number) => 172 - v * 27;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <strong>{reading}</strong>
    <Stage viewBox={[0, 0, 360, 204]} title={vi ? 'Điện áp tụ theo thời gian' : 'Capacitor voltage over time'}
      description={reading} style={{ maxWidth: 540, margin: 'auto', display: 'block' }}>
      <LED x={306} y={24} glow={on && !(reduced && isPlaying) ? 1 : 0} />
      <g fill="currentColor" fontSize={13}>
        <text x={40} y={24}>555 · 6 V</text>
        {[0, 2, 4].map(v => <g key={v}>
          <text x={4} y={y(v)+4}>{v} V</text>
          <path d={`M40 ${y(v)}H340`} stroke="currentColor" strokeDasharray={v ? '4 4' : undefined} />
        </g>)}
        <text x={40} y={194}>0 s</text>
        <text x={340} y={194} textAnchor="end">{fmt(span)} s</text>
      </g>
      <polyline points={trace.map((v,i) => [40 + i * 0.75, y(v)].join(',')).join(' ')}
        stroke="var(--accent)" strokeWidth={3} fill="none" />
      {(!reduced || !isPlaying) && <circle cx={40 + 300 * Math.min(1, Math.max(0, seconds / span))}
        cy={y(voltage)} r={5} fill="var(--ink)" />}
    </Stage>
    <p>{vi ? 'Mức cao' : 'High'} = {fmt(high)} s
      {second > 0 && <> · {vi ? 'Mức thấp' : 'Low'} = {fmt(low)} s · {fmt(1 / period)} Hz
        · {vi ? 'Hệ số lấp đầy' : 'Duty cycle'} = {fmt(100 * high / period)}%</>}</p>
    <button type="button" className={button} onClick={session.replay}>
      {second ? (vi ? 'Chạy ba chu kỳ' : 'Run three cycles') : (vi ? 'Kích một xung' : 'Trigger one pulse')}
    </button>{' '}
    {second > 0 && <button type="button" className={button}
      onClick={() => onParametersChange({ second: second >= 100 ? 10 : second + 10 })}>
      {vi ? 'Đổi R2' : 'Change R2'}</button>}
    <PlaybackControls labels={labels[locale]} playing={isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={position > 0} canStepForward={!end} />
    <figcaption>{second
      ? (vi ? 'Tụ nạp qua R1 và R2, rồi xả qua R2.' : 'C charges through R1 and R2, then discharges through R2.')
      : (vi ? 'Tụ nạp qua R. Khi đạt 4 V, tụ xả và LED tắt.' : 'C charges through R. At 4 V it discharges and the LED goes out.')}</figcaption>
  </figure>;
}

export default function MonostableView(props: LessonViewProps) {
  return <TimerView {...props} factory={createMonostableModel} calculate={pulse} />;
}

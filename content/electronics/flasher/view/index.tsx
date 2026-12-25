'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createFlasherModel, dt } from '../model';
import { PlaybackControls } from '@htw/ui';
import { Battery, Capacitor, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { usePrefersReducedMotion } from '@htw/renderer-2d/core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 0,01 s',
    forward: 'Tiến 0,01 s', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back 0.01 s',
    forward: 'Forward 0.01 s', reset: 'Reset', speed: 'Speed' },
};
const hints: Record<string, [string, string]> = {
  start: ['Bật nguồn rồi nhấn Phát. Đèn nào sáng trước?', 'Power on and press Play. Which LED lights first?'],
  swap: ['Khi đèn đỏ sáng, theo dõi đường đứt nét của Q2.', 'While red is on, follow the dashed Q2 trace.'],
  tune: ['Tăng riêng C1 rồi so sánh hai khoảng sáng.', 'Increase only C1 and compare the two on-times.'],
};

export default function FlasherView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createFlasherModel, { dt });
  const reduced = usePrefersReducedMotion();
  const set = session?.setParameters;
  const reset = session?.reset;
  const { c1, c2, power } = parameters;
  useEffect(() => {
    if (typeof c1 === 'number' && typeof c2 === 'number' && typeof power === 'boolean'
      && set?.({ c1, c2, power }).ok) reset?.();
  }, [c1, c2, power, set, reset]);
  if (!session) return null;
  const { red, green, q1, q2, trace, seconds, tick, parameters: p } = session.state;
  const vi = locale === 'vi';
  const fmt = (n: number) => n.toFixed(2).replace('.', vi ? ',' : '.');
  const status = red ? (vi ? 'Q1 dẫn · Đèn đỏ sáng' : 'Q1 on · Red lit')
    : green ? (vi ? 'Q2 dẫn · Đèn xanh sáng' : 'Q2 on · Green lit')
    : (vi ? 'Nguồn tắt' : 'Power off');
  const toggle = () => onParametersChange({ power: !p.power });
  const x = (i: number) => 52 + 340 * i / trace.points.length;
  const y = (v: number) => 83 - 80 * v;
  const period = fmt(trace.points.length * dt);
  const legend = vi ? 'Điện áp cực gốc · Q1 nét liền, Q2 nét đứt' : 'Base voltage · Q1 solid, Q2 dashed';
  const hideMotion = reduced && session.isPlaying;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{(hints[stepId] ?? hints.start)![vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 420, 252]} title={vi ? 'Mạch đa hài tự dao động' : 'Astable multivibrator'}
      description={status} style={{ maxWidth: 490, display: 'block', margin: 'auto' }}>
      <Wire d="M24 106V18H340 M24 154V238H340 M80 18V32 M80 80V84 M80 132V176 M80 224V238 M340 18V32 M340 80V84 M340 132V176 M340 224V238" />
      <g onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect x={0} y={94} width={48} height={72} fill="transparent" />
        <Battery x={24} y={130} rotation={90} />
      </g>
      {[80,340].map((a,i) => <g key={a}>
        <Resistor x={a} y={56} rotation={90} />
        <LED x={a} y={108} rotation={90} glow={!hideMotion && (i ? green : red) ? 1 : 0}
          glowColor={i ? '#22c55e' : '#fa5252'} />
        <Resistor x={i ? 260 : 160} y={56} rotation={90} />
      </g>)}
      <Wire d="M160 18V32 M260 18V32 M160 80V200H116 M260 80V200H304 M80 144H96 M144 144L260 188 M340 144H324 M276 144L160 188" />
      <Capacitor x={120} y={144} /><Capacitor x={300} y={144} />
      <g transform="translate(160 0) scale(-1 1)"><Transistor kind="npn" x={68} y={200} /></g>
      <Transistor kind="npn" x={328} y={200} />
      {[[80,144],[340,144],[160,188],[260,188]].map(([a,b]) =>
        <circle key={a} cx={a} cy={b} r={4} fill="currentColor" />)}
      <g fill="currentColor" textAnchor="middle" fontSize={14}>
        <text x={24} y={86}>{p.power ? 3 : 0} V</text>
        <text x={44} y={60}>220 Ω</text><text x={378} y={60}>220 Ω</text>
        <text x={210} y={60}>2 × 47 kΩ</text>
        <text x={128} y={125}>C1</text><text x={292} y={125}>C2</text>
        <text x={52} y={205}>Q1</text><text x={368} y={205}>Q2</text>
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]" onClick={toggle}>
      {p.power ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}
    </button>{' '}<strong>{status}</strong>
    {p.power && <>
      <p>{legend}<br />t = {fmt(seconds)} s · Q1 = {fmt(q1)} V · Q2 = {fmt(q2)} V</p>
      <svg viewBox="0 0 420 143" width="100%" role="img" aria-label={legend} fill="currentColor" fontSize={14}>
        <path d="M52 12V112 M52 83H392 M52 27H392" stroke="var(--line)" fill="none" />
        <text x={2} y={31}>{fmt(0.7)} V</text><text x={15} y={88}>0 V</text>
        {(['q1','q2'] as const).map(key => <polyline key={key} fill="none" strokeWidth={3}
          stroke={key === 'q1' ? 'var(--accent)' : 'currentColor'} strokeDasharray={key === 'q2' ? '6 4' : undefined}
          points={[...trace.points, trace.points[0]!].map((v,i) => x(i) + ',' + y(v[key])).join(' ')} />)}
        {!hideMotion && <path d={`M${x(tick)} 12V113`} stroke="currentColor" strokeWidth={2} />}
        <text x={52} y={133}>0 s</text><text x={392} y={133} textAnchor="end">{period} s</text>
      </svg>
      <p>{vi ? 'Đỏ' : 'Red'} {fmt(trace.redTicks * dt)} s · {vi ? 'Xanh' : 'Green'} {fmt(trace.greenTicks * dt)} s · T = {period} s</p>
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
        onClick={() => session.seek(session.position + (red ? trace.redTicks : trace.points.length) - tick)}>
        {vi ? 'Đến lần đổi đèn kế tiếp' : 'Next switch'}
      </button>
      <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
        onPlayingChange={play => play ? session.play() : session.pause()} onSpeedChange={session.setSpeed}
        onReset={session.reset} onStepBack={session.stepBack} onStepForward={session.stepForward}
        canStepBack={session.position > 0} canStepForward />
    </>}
    <figcaption style={{ color: 'var(--muted)' }}>{vi
      ? 'Hai dây chéo không nối nhau. Đổi tụ sẽ đưa thời gian về 0. Khi giảm chuyển động, hãy tạm dừng để xem đèn.'
      : 'The crossing wires do not connect. Changing a capacitor resets time. With reduced motion, pause to see the lamps.'}</figcaption>
  </figure>;
}

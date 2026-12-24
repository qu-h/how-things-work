'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';
import { code, createStepperModel, prizes } from '@htw/simulation-engine/models/arduino-stepper';
import { CodePanel, SerialMonitor, SketchControls, UnoBoardSvg } from '../../core/arduino';

export default function Stepper({ locale, parameters, stepId }: LessonViewProps) {
  const session = useSimulation(createStepperModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const reset = session?.reset;
  const pause = session?.pause;
  const done = session?.state.done;
  const { speed, accel, turns, dir } = parameters;
  useEffect(() => {
    reset?.();
    update?.({ speed: Number(speed), accel: Number(accel), turns: Number(turns), dir: String(dir), round: 0 });
  }, [update, reset, speed, accel, turns, dir]);
  useEffect(() => { if (done) pause?.(); }, [done, pause]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const moving = session.isPlaying && !done && s.round > 0;
  const params = { speed: s.speed, accel: s.accel, turns: s.turns, dir: s.dir };
  function start(round: number) {
    reset?.();
    update?.({ ...params, round });
    if (round) session?.play();
  }
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <UnoBoardSvg led={s.led}/>
    <p>{stepId === 'drive' ? (vi ? 'D2 khởi động lượt quay. D8–D11 điều khiển ULN2003.' : 'D2 starts a spin. D8–D11 control the ULN2003.')
      : stepId === 'distance' ? (vi ? 'Mỗi ô cách nhau 256 bước.' : 'Sector centres are 256 steps apart.')
      : (vi ? 'Quan sát tốc độ khi gần đích.' : 'Watch the speed near the target.')}</p>
    <svg role="img" aria-label={vi ? 'Vòng thưởng tám ô' : 'Eight-sector prize wheel'}
      viewBox="-150 -165 300 315" style={{ width: '100%', maxHeight: 310 }}>
      {!(moving && reduced) && <g transform={`rotate(${s.position * 360 / 2048})`}>
        {prizes.map((prize, i) => <g key={prize} transform={`rotate(${-45 * i})`}>
          <path d="M0 0L-53.58 -129.34A140 140 0 0 1 53.58 -129.34Z"
            fill={i % 2 ? 'var(--surface)' : 'var(--tint)'} stroke="var(--line)"/>
          <text y="-95" fill="currentColor" fontSize="12" textAnchor="middle">{prize}</text>
          <text y="-63" fill="currentColor" textAnchor="middle">{i}</text>
        </g>)}
      </g>}
      <path d="M-10 -159H10L0 -134Z" fill="var(--accent)"/>
      <circle r="17" fill="var(--accent)"/>
    </svg>
    <p>{moving ? (vi ? 'Tạm dừng để xem từng cuộn dây.' : 'Pause to inspect coils.')
      : s.coils.map((on, i) => 'D' + (8 + i) + ' → ' + 'ABCD'[i] + ' ' + Number(on)).join(' · ')}</p>
    <figcaption>{s.ms} ms · {vi ? 'Đích' : 'Target'} {s.target} · {s.steps}/{s.total} {vi ? 'bước' : 'steps'} · {Math.round(s.rate)} {vi ? 'bước/s' : 'steps/s'}</figcaption>
    <button type="button" disabled={s.round > 0 && !done} onClick={() => start(s.round + 1)}>
      {vi ? 'Quay vòng' : 'Spin'} (D2)
    </button>
    <SketchControls locale={locale} session={{ ...session, reset: () => start(0) }}/>
    <SerialMonitor label={vi ? 'Màn hình nối tiếp' : 'Serial monitor'} lines={s.serial}/>
    <CodePanel code={code(s)} line={moving && reduced ? 0 : s.line}/>
  </figure>;
}

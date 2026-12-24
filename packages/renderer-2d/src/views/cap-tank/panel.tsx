import { PlaybackControls } from '@htw/ui';
import { dt, lastStep } from '@htw/simulation-engine/models/cap-tank';
import type { SimulationSession } from '../../core/use-simulation';
import { Stage } from '../../core/stage';

interface Trace {
  step: number;
  voltage: number;
  current: number;
  error: boolean;
  points: readonly (readonly [number, number])[];
}

export function Panel<P, S extends Trace>({ session, vi, mode }: {
  session: SimulationSession<P, S>; vi: boolean; mode: 'tank' | 'flash' | 'pair';
}) {
  const { state, position, isPlaying } = session;
  const tank = mode === 'tank';
  const flash = mode === 'flash';
  const end = position === lastStep;
  const labels = vi
    ? { group: 'Điều khiển thời gian', play: tank ? 'Mở van' : 'Bật nguồn', pause: tank ? 'Khóa van' : 'Tạm dừng',
        back: 'Lùi 0,01 s', forward: 'Tiến 0,01 s', reset: tank ? 'Tháo nước' : 'Xả tụ', speed: 'Tốc độ' }
    : { group: 'Playback', play: tank ? 'Open tap' : 'Power on', pause: tank ? 'Close tap' : 'Pause',
        back: 'Back 0.01 s', forward: 'Forward 0.01 s', reset: tank ? 'Drain' : 'Discharge', speed: 'Speed' };
  const fmt = (value: number) => value.toFixed(2).replace('.', vi ? ',' : '.');
  const reading = 't = ' + fmt(state.step * dt) + ' s · U = ' + fmt(state.voltage) + ' V · I = ' + fmt(state.current) + ' mA';
  const unit = flash ? 'I (mA)' : 'U (V)';
  const max = flash ? 12 : 5;
  const x = (t: number) => 30 + 14 * t;
  const y = (n: number) => 94 - 70 * n / max;
  return <>
    {state.error && <p role="alert">{vi ? 'Không giải được mạch. Hãy đặt lại.' : 'Circuit solve failed. Reset to retry.'}</p>}
    <strong className="tabular-nums">{reading}</strong>
    <Stage viewBox={[0, 0, 345, 119]} title={unit} description={reading} style={{ maxWidth: 510, margin: 'auto' }}>
      <g fill="currentColor" fontSize={12}>
        <text x={30} y={14}>{unit}</text><text x={24} y={28} textAnchor="end">{max}</text>
        {[0, 5, 10, 15, 20].map(t => <g key={t}>
          <path d={`M${x(t)} 24V94`} stroke="var(--line)" />
          <text x={x(t)} y={110} textAnchor="middle">{t}</text>
        </g>)}
        <text x={325} y={110}>s</text>
        <path d="M30 24V94H310" stroke="currentColor" fill="none" />
        <polyline fill="none" stroke="var(--accent)" strokeWidth={2.5}
          points={state.points.map(([t,n]) => x(t) + ',' + y(n)).join(' ')} />
        <circle cx={x(state.step * dt)} cy={y(flash ? state.current : state.voltage)} r={3} fill="var(--accent)" />
      </g>
    </Stage>
    <button type="button" className="rounded-lg bg-[var(--tint)] p-3 text-[var(--accent)]"
      onClick={() => session.seek(100)}>{vi ? 'Đến mốc 1 giây' : 'Jump to 1 second'}</button>
    <PlaybackControls labels={labels} playing={isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset} onStepBack={session.stepBack}
      onStepForward={session.stepForward} canStepBack={position > 0} canStepForward={!end} />
  </>;
}

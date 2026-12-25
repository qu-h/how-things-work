'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPowerModel } from '../model';
import { PlaybackControls } from '@htw/ui';
import { Battery, Resistor, Switch, Wire } from '@htw/renderer-2d/core/circuit';
import { Stage } from '@htw/renderer-2d/core/stage';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const labels = {
  vi: { group: 'Thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 0,2 s',
    forward: 'Tiến 0,2 s', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Time', play: 'Play', pause: 'Pause', back: 'Back 0.2 s',
    forward: 'Forward 0.2 s', reset: 'Reset', speed: 'Speed' },
};

export default function PowerView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createPowerModel, { dt: 0.2 });
  const set = session?.setParameters;
  const { voltage, resistance, rating, enabled } = parameters;
  useEffect(() => {
    if (typeof voltage === 'number' && typeof resistance === 'number'
      && typeof rating === 'string' && typeof enabled === 'boolean') {
      set?.({ voltage, resistance, rating, enabled });
    }
  }, [set, voltage, resistance, rating, enabled]);
  if (!session) return null;
  const s = session.state;
  const t = (vi: string, en: string) => locale === 'vi' ? vi : en;
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format;
  const status = s.failed ? t('Đã đứt · Đặt lại để thay điện trở', 'Open failure · Reset to replace')
    : !s.enabled ? t('Đã ngắt nguồn', 'Supply off')
    : s.target > 1 + 1e-10 ? t('Quá định mức', 'Over rating') : t('Trong định mức', 'Within rating');
  const reading = f(s.current * 1000) + ' mA · ' + f(s.power) + ' W / ' + f(s.watts) + ' W';
  const start = s.trace[0]![0];
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'rating' ? t('Đổi định mức. Dòng điện có đổi không?', 'Change the rating. Does current change?')
      : stepId === 'cool' ? t('Ngắt nguồn khi đang phát và theo dõi đồ thị.', 'Switch off during playback and watch the trace.')
      : t('Bật nguồn rồi nhấn Phát để theo dõi nhiệt.', 'Switch on and press Play to track heating.')}</p>
    <Stage viewBox={[0,0,340,266]} title={t('Nhiệt ở điện trở', 'Resistor heating')}
      description={reading + ' · ' + status} style={{ maxWidth: 480, display: 'block', margin: 'auto' }}>
      <Wire d="M54 46V26H140 M188 26H256V46 M256 94V114H54V94" />
      <Battery x={54} y={70} rotation={90} />
      <Switch x={164} y={26} closed={s.enabled} />
      <circle cx={256} cy={70} r={27} fill="var(--accent)" opacity={Math.min(0.65, s.heat * 0.32)} />
      {s.failed ? <Wire d="M256 46V60 M256 80V94" /> : <Resistor x={256} y={70} rotation={90} />}
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={24} y={75}>{f(s.voltage)} V</text><text x={303} y={75}>{s.resistance} Ω</text>
        <text x={155} y={75}>{f(s.power)} W</text>
      </g>
      <g transform="translate(12 126)">
        <CurveChart width={316} height={136} points={s.trace.map(([x,y]) => [x-start,y])}
          xLabel={f(start) + ' – ' + f(s.time) + ' s'} yLabel={t('Mức nhiệt', 'Heat level') + ' (%) · ' + f(s.heat * 100) + '%'} />
      </g>
    </Stage>
    {parameters.board === true && <div style={{ background: 'var(--tint)', borderRadius: 12, padding: 12 }}>
      <strong>{t('Bảng cắm · mỗi hàng là một nút', 'Breadboard · each row is one node')}</strong>
      {[
        ['+', t('Cực dương', 'Positive'), t('Công tắc vào', 'Switch in')],
        ['1', t('Công tắc ra', 'Switch out'), 'R ↑'],
        ['−', t('Cực âm', 'Negative'), 'R ↓'],
      ].map(([node, ...pins]) => <div key={node} style={{ display: 'flex', gap: 8, paddingBlock: 6 }}>
        <b>{node}</b>
        {pins.map(pin => <span key={pin} style={{ flex: 1, borderBottom: '2px solid var(--accent)' }}>● {pin}</span>)}
      </div>)}
      <small>{t('↑ chân trên · ↓ chân dưới', '↑ upper lead · ↓ lower lead')}</small>
    </div>}
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]"
      onClick={() => onParametersChange({ enabled: !s.enabled })}>
      {s.enabled ? t('Ngắt nguồn', 'Switch off') : t('Bật nguồn', 'Switch on')}
    </button>
    <strong aria-live="polite"> {reading} · {status}</strong>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? session.play() : session.pause()} onSpeedChange={session.setSpeed}
      onReset={session.reset} onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={session.position > session.firstStep} canStepForward />
    <figcaption>{f(s.time)} s · {t('Mức nhiệt tương đối', 'Relative heat')} {f(s.heat * 100)}%
      {' · '}{t('100% là mức ổn định ở công suất định mức.', '100% is the steady level at rated power.')}</figcaption>
  </figure>;
}

'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createRectifierModel, interval, samples } from '../model';
import { PlaybackControls } from '@htw/ui';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Diode, LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { usePrefersReducedMotion } from '@htw/renderer-2d/core/prefers-reduced-motion';

const labels = {
  vi: { group: 'Điều khiển thời gian', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi 0,5 ms',
    forward: 'Tiến 0,5 ms', reset: 'Đặt lại', speed: 'Hệ số phát' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Back 0.5 ms',
    forward: 'Forward 0.5 ms', reset: 'Reset', speed: 'Playback multiplier' },
};
const prompts: Record<string, string[]> = {
  half: ['Chọn một điốt và xem đỉnh âm.', 'Select one diode and inspect the negative peak.'],
  pairs: ['Chọn cầu và so sánh hai đỉnh.', 'Select the bridge and compare both peaks.'],
  count: ['Đếm các xung dòng trong 20 ms.', 'Count the current pulses in 20 ms.'],
};

export default function RectifierView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const { build, speed } = parameters;
  const session = useSimulation(createRectifierModel, { dt: interval * (speed === 'real' ? 1 : 25) });
  const reduced = usePrefersReducedMotion();
  const set = session?.setParameters;
  useEffect(() => {
    if ((build === 'one' || build === 'bridge') && (speed === 'slow' || speed === 'real')) set?.({ build, speed });
  }, [build, speed, set]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const bridge = s.build === 'bridge';
  const steady = session.isPlaying && (reduced || s.speed === 'real' || session.speed > 1);
  const fmt = (n: number) => (Math.abs(n) < 0.005 ? 0 : n).toLocaleString(locale, { maximumFractionDigits: 2 });
  const reading = steady ? (vi ? 'Dòng trung bình ' : 'Mean current ') + fmt(s.average) + ' mA'
    : [fmt(s.phase / 2) + ' ms', fmt(s.volts) + ' V', fmt(s.ma) + ' mA',
      s.path || (vi ? 'LED tắt' : 'LED off')].join(' · ');
  const peak = (index: number) => session.seek(session.position + (samples + index - s.phase) % samples);
  const x = (i: number) => 30 + i * 7;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 340, 328]} title={vi ? 'Chỉnh lưu dòng qua LED' : 'Rectified LED current'}
      description={reading} style={{ maxWidth: 500, margin: 'auto', display: 'block' }}>
      <Wire d="M120 30H280V50 M280 98V112 M280 160V170H120" />
      <Resistor x={280} y={74} rotation={90} />
      <LED x={280} y={136} rotation={90} glowColor="#ef4444" glow={(steady ? s.average : s.ma) / 13} />
      {bridge ? <>
        {([[85,65,-45],[155,135,-45],[155,65,-135],[85,135,-135]] as const).map(([cx,cy,angle], i) =>
          <g key={i} style={{ color: !steady && s.path.includes('D' + (i+1)) ? 'var(--accent)' : 'var(--ink)' }}>
            <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
              <Wire d="M-49.5 0H-24 M24 0H49.5" /><Diode />
            </g>
            <text x={cx < 120 ? cx-32 : cx+12} y={cy < 100 ? cy-10 : cy+18} fill="currentColor" fontSize={13}>D{i+1}</text>
          </g>)}
        <Wire d="M30 100H50 M190 100H210" />
      </> : <>
        <Wire d="M30 100H50V30H61 M109 30H120 M120 170H210V100" />
        <Diode x={85} y={30} />
        <text x={75} y={16} fill="currentColor">D1</text>
      </>}
      <g fill="currentColor" fontSize={13} textAnchor="middle">
        <text x={20} y={105}>A</text><text x={220} y={105}>B</text>
        <text x={120} y={104}>~ 50 Hz</text><text x={312} y={78}>220 Ω</text>
        <text x={170} y={198}>{vi ? 'Nét đứt: A−B (±6 V) · Liền: LED (mA)' : 'Dashed: A−B (±6 V) · Solid: LED (mA)'}</text>
        <text x={30} y={318}>0</text><text x={170} y={318}>10</text><text x={303} y={318}>20 ms</text>
      </g>
      <path d="M30 260H310" stroke="currentColor" opacity={0.4} />
      <polyline points={s.trace.map((p,i) => x(i)+','+(260-p.volts*6)).join(' ')}
        stroke="currentColor" strokeDasharray="4 3" fill="none" />
      <polyline points={s.trace.map((p,i) => x(i)+','+(260-p.ma*3)).join(' ')}
        stroke="var(--accent)" strokeWidth={3} fill="none" />
      {!steady && <path d={`M${x(s.phase)} 208V300`} stroke="currentColor" />}
    </Stage>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
        onClick={() => onParametersChange({ build: bridge ? 'one' : 'bridge' })}>
        {bridge ? (vi ? 'Dùng một điốt' : 'Use one diode') : (vi ? 'Dùng cầu' : 'Use bridge')}</button>
      {[10, 30].map(i => <button key={i} type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
        onClick={() => peak(i)}>{i === 10 ? '+6 V' : '−6 V'}</button>)}
    </div>
    <p aria-live={session.isPlaying ? 'off' : 'polite'}><strong>{reading}</strong></p>
    <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
      onPlayingChange={play => play ? session.play() : session.pause()} onSpeedChange={session.setSpeed}
      onReset={session.reset} onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={session.position > session.firstStep} />
    <figcaption>{vi ? 'A và B là hai đầu nguồn. Hai nút điện áp dừng tại đỉnh sóng. Đổi thang thời gian sẽ về đầu chu kỳ.'
      : 'A and B are the source terminals. Voltage buttons pause at the peaks. Changing the time scale restarts the cycle.'}</figcaption>
  </figure>;
}

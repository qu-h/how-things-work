'use client';

import { PlaybackControls } from '@htw/ui';
import type { SimulationSession } from '../use-simulation';

export * from './board';
export * from './breadboard';

export function CodePanel({ code, line }: { code: string; line: number }) {
  return <pre style={{ overflowX: 'auto', background: 'var(--surface)', color: 'var(--ink)',
    border: '1px solid var(--line)', borderRadius: 12, paddingBlock: 8, fontFamily: 'monospace' }}>
    <code>{code.split('\n').map((source, index) => {
      const active = line === index + 1;
      return <span key={index} aria-current={active ? 'step' : undefined}
        style={{ display: 'block', minWidth: 'max-content', paddingInline: 8,
          background: active ? 'var(--tint)' : undefined, fontWeight: active ? 700 : 400 }}>
        <span style={{ color: 'var(--accent)' }}>{active ? '▶' : ' '} {String(index+1).padStart(2)} </span>{source}
      </span>;
    })}</code>
  </pre>;
}

export function SerialMonitor({ lines, label }: { lines: readonly string[]; label: string }) {
  return <section><strong>{label}</strong>
    <pre role="log" aria-label={label} style={{ maxHeight: 180, overflow: 'auto',
      background: 'var(--tint)', padding: 12 }}>{lines.join('\n')}</pre>
  </section>;
}

const labels = {
  vi: { group: 'Điều khiển', play: 'Chạy', pause: 'Tạm dừng', back: 'Lùi 50 ms',
    forward: 'Tiến 50 ms', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Run', pause: 'Pause', back: 'Back 50 ms',
    forward: 'Forward 50 ms', reset: 'Reset', speed: 'Speed' },
};
export function SketchControls<P,S>({ locale, session }: {
  locale: 'vi' | 'en'; session: SimulationSession<P,S>;
}) {
  return <PlaybackControls labels={labels[locale]} playing={session.isPlaying} speed={session.speed}
    onPlayingChange={play => play ? session.play() : session.pause()}
    onSpeedChange={session.setSpeed} onReset={session.reset}
    onStepBack={session.stepBack} onStepForward={session.stepForward}
    canStepBack={session.position > session.firstStep} canStepForward />;
}

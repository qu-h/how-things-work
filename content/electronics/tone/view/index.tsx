'use client';

import { useEffect, useRef, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createToneModel } from '../model';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Potentiometer } from '@htw/renderer-2d/core/components';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Trace } from './trace';

function useTone(sound: boolean, frequency: number) {
  const oscillator = useRef<OscillatorNode | null>(null);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!sound) return;
    let context: AudioContext | undefined;
    let active = true;
    try {
      const audio = new AudioContext();
      context = audio;
      const gain = audio.createGain();
      gain.gain.value = 0.025;
      const source = audio.createOscillator();
      source.type = 'square';
      source.connect(gain).connect(audio.destination);
      oscillator.current = source;
      source.start();
      audio.onstatechange = () => { if (active) setBlocked(audio.state !== 'running'); };
      setBlocked(audio.state !== 'running');
      void audio.resume().catch(() => { if (active) setBlocked(true); });
    } catch { setBlocked(true); }
    return () => {
      active = false;
      oscillator.current?.stop();
      oscillator.current = null;
      void context?.close();
    };
  }, [sound]);
  useEffect(() => {
    const node = oscillator.current;
    if (node) node.frequency.setTargetAtTime(frequency, node.context.currentTime, 0.005);
  }, [frequency, sound]);
  return sound && blocked;
}

export default function ToneView({ parameters, locale, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createToneModel);
  const set = session?.setParameters;
  const { pot, sound } = parameters;
  useEffect(() => {
    if (typeof pot === 'number' && typeof sound === 'boolean') set?.({ pot, sound });
  }, [pot, sound, set]);
  const s = session?.state;
  const blocked = useTone(!!s?.sound, s?.frequency ?? 440);
  if (!s) return null;
  const vi = locale === 'vi';
  const reading = Math.round(s.frequency) + ' Hz · ' + (s.note ?? (vi ? 'Cao hơn C8' : 'Above C8'));
  const f = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'listen' ? (vi ? 'Giảm âm lượng trước khi bật âm.' : 'Lower your volume before listening.')
      : stepId === 'compare' ? (vi ? 'So sánh số xung ở hai đầu thang.' : 'Compare pulse counts at both ends.')
      : (vi ? 'Theo dõi R2 khi tăng cao độ.' : 'Watch R2 as you raise the pitch.')}</p>
    <Stage viewBox={[0,0,350,145]} title={vi ? 'Xung điều khiển đĩa áp điện' : 'Piezo drive pulses'}
      description={reading} style={{ maxWidth: 560, margin: 'auto', display: 'block' }}>
      <g fill="currentColor" textAnchor="middle" fontSize={13}>
        <Potentiometer x={40} y={28} />
        <text x={115} y={28}>R2 = {f(s.r2)} kΩ</text>
        <text x={252} y={28}>555 → {Math.round(s.frequency)} Hz</text>
        <Trace high={s.high} low={s.low} />
      </g>
    </Stage>
    <p aria-live="polite">{reading} · {vi ? 'Chu kỳ' : 'Period'} {f(1000 / s.frequency)} ms</p>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]" aria-pressed={s.sound}
      onClick={() => onParametersChange({ sound: !s.sound })}>
      {s.sound ? (vi ? 'Tắt âm' : 'Mute') : (vi ? 'Bật âm' : 'Play tone')}
    </button>
    {blocked && <p role="status">{vi ? 'Âm thanh chưa khả dụng. Hãy tắt rồi bật lại âm.' : 'Audio unavailable. Mute and try again.'}</p>}
    <figcaption>{vi ? 'Mỗi cặp mức cao và thấp tạo một chu kỳ. Tắt âm vẫn xem được đồ thị.'
      : 'One high and one low make a cycle. The trace remains visible when muted.'}</figcaption>
  </figure>;
}

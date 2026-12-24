'use client';

import { useEffect } from 'react';
import { UNO_TICK_MS, type LessonViewProps } from '@htw/simulation-engine';
import { constrain, createProjectModel, defaults, projectCode, type ProjectParameters }
  from '@htw/simulation-engine/models/arduino-project';
import { CodePanel, SketchControls, UnoBoardSvg } from '../../core/arduino';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

export default function ProjectView({ locale, parameters, onParametersChange, stepId }: LessonViewProps) {
  const session = useSimulation(createProjectModel, { dt: UNO_TICK_MS / 1000 });
  const reduced = usePrefersReducedMotion();
  const update = session?.setParameters;
  const { obstacle, gap, sweep, near, far } = { ...defaults, ...parameters };
  const current = session?.state;
  useEffect(() => {
    if (!current || (current.obstacle === obstacle && current.gap === gap &&
      current.sweep === sweep && current.near === near && current.far === far)) return;
    const p: ProjectParameters = { obstacle, gap, sweep, near, far };
    const valid = constrain(p, current.near);
    if (valid !== p) {
      onParametersChange({ near: valid.near, far: valid.far });
      return;
    }
    update?.(valid);
  }, [update, obstacle, gap, sweep, near, far, current, onParametersChange]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const targets = vi ? { car: 'Ô tô', box: 'Hộp', wall: 'Tường', ball: 'Bóng' }
    : { car: 'Car', box: 'Box', wall: 'Wall', ball: 'Ball' };
  const lights = [
    [4, vi ? 'Đỏ' : 'Red', '#ed5353', s.red, '≤ ' + s.near, s.near],
    [3, vi ? 'Vàng' : 'Yellow', '#f5bd31', s.yellow, (s.near + 1) + '–' + s.far, s.far],
    [2, vi ? 'Xanh' : 'Green', '#35c484', s.green, '> ' + s.far, s.far + 1],
  ] as const;
  const steady = session.isPlaying && s.sweep && (reduced || Math.min(
    s.far - s.near, Math.max(1, s.near - 5), Math.max(1, 50 - s.far),
  ) * 100 / session.speed < 350);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'wire' ? (vi ? 'D9 phát xung Trig, D10 nhận Echo. Các mô-đun dùng chung GND.'
      : 'D9 sends Trig and D10 reads Echo. Both modules share GND.')
      : stepId === 'measure' ? (vi ? 'Chia thời gian Echo cho 58 rồi lấy phần nguyên.' : 'Divide Echo time by 58 and drop the fraction.')
      : (vi ? 'Chọn một đèn để thử khoảng cách tại biên. Kéo thanh bên dưới để dừng vật cản.'
        : 'Select a light to try a boundary distance. Drag the slider below to stop the obstacle.')}</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {lights.map(([pin, name, color, active, range, sample]) =>
        <button key={pin} type="button" disabled={sample < 5 || sample > 50}
          onClick={() => onParametersChange({ gap: sample, sweep: false })}
          style={{ flex: '1 1 90px', padding: 10, borderRadius: 12, color: 'var(--ink)',
            background: 'var(--tint)', border: '2px solid ' + (active && !steady ? 'var(--accent)' : 'transparent') }}>
          <span aria-hidden style={{ display: 'block', margin: '0 auto 6px', width: 26, height: 26,
            borderRadius: '50%', background: color, opacity: steady || active ? 1 : 0.2 }}/>
          <strong>{name} · D{pin}</strong><br/>{range} cm<br/>{active ? 'HIGH' : 'LOW'}
        </button>)}
    </div>
    <label style={{ display: 'block', marginTop: 12 }}>
      HC-SR04 ↔ {targets[s.obstacle]} · {s.cm} cm
      <input type="range" min={5} max={50} value={steady ? s.gap : s.cm} style={{ width: '100%', height: 44 }}
        onChange={e => onParametersChange({ gap: e.currentTarget.valueAsNumber, sweep: false })}/>
    </label>
    <figcaption>{s.ms} ms · Echo {s.echoUs} µs ÷ 58 → {s.cm} cm · {lights.find(light => light[3])?.[1]}</figcaption>
    {steady && <p>{vi ? 'Tạm dừng để xem đèn và dòng lệnh được tô sáng.' : 'Pause to see the active lamp and highlighted line.'}</p>}
    <SketchControls locale={locale} session={session}/>
    <UnoBoardSvg led={s.led}/>
    <CodePanel code={projectCode(s)} line={steady ? 0 : s.line}/>
  </figure>;
}

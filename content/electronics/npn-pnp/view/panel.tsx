import type { ReactNode } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { Stage } from '@htw/renderer-2d/core/stage';

type PanelProps = LessonViewProps & {
  title: string; prompt: string; status: string; failed: boolean;
  hold: (active: boolean) => void; children: ReactNode; touch?: boolean;
};

export const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export function Panel({ locale, parameters, onParametersChange, title, prompt, status,
  failed, hold, children, touch }: PanelProps) {
  const vi = locale === 'vi';
  const power = parameters.power !== false;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <Stage viewBox={[0, 0, 340, 228]} title={title} description={status}
      style={{ display: 'block', maxWidth: 510, margin: 'auto' }}>
      {children}
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      <button type="button" className={button} aria-pressed={power}
        onClick={() => onParametersChange({ power: !power })}>
        {power ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}
      </button>
      <button type="button" className={button} style={{ touchAction: 'none', userSelect: 'none' }}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); hold(true); }}
        onLostPointerCapture={() => hold(false)} onBlur={() => hold(false)}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') hold(true); }}
        onKeyUp={() => hold(false)}>
        {touch ? (vi ? 'Chạm và giữ' : 'Touch and hold') : (vi ? 'Nhấn giữ' : 'Press and hold')}
      </button>
    </div>
    <figcaption aria-live="polite" style={{ textAlign: 'center', marginTop: 12 }}>
      {failed ? (vi ? 'Không tìm được điểm làm việc.' : 'No operating point found.') : status}
    </figcaption>
  </figure>;
}

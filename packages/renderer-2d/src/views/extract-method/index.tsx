'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createExtractModel, stages } from '@htw/simulation-engine/models/extract-method';
import { useSimulation } from '../../core/use-simulation';

const original = [
  'function before(total: number) {',
  '  const free = total >= 50;',
  '  const fee = free ? 0 : 5;',
  '  return total + fee;',
  '}',
];
const extracted = [
  'function shipping(total: number) {',
  ...original.slice(1, 3),
  '  return fee;',
  '}',
  '',
  'function after(total: number) {',
  '  const fee = shipping(total);',
  '  return total + fee;',
  '}',
];

const prompts = {
  vi: [
    'Chọn hai dòng tính phí. Chúng đọc total và tạo ra fee.',
    'Đưa hai dòng vào shipping. Truyền total vào và trả về fee.',
    'Gọi shipping(total) tại vị trí cũ. Phép cộng vẫn nằm ở hàm gọi.',
    'So sánh hai kết quả. Thử lần lượt 49, 50 và 51 để kiểm tra ngưỡng miễn phí.',
  ],
  en: [
    'Select the two fee lines. They read total and produce fee.',
    'Move both lines into shipping. Pass in total and return fee.',
    'Call shipping(total) at the original site. Keep the addition in the caller.',
    'Compare the results. Try 49, 50 and 51 to check the free shipping threshold.',
  ],
};

function Listing({ title, lines, focus }: { title: string; lines: string[]; focus: number[] }) {
  return (
    <section style={{ minWidth: 0, flex: '1 1 20rem' }}>
      <h3 style={{ fontWeight: 700 }}>{title}</h3>
      <pre style={{ fontSize: '0.875rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        <code>{lines.map((line, i) => (
          <span key={i} style={{ display: 'block', minHeight: '1.5em', paddingInline: 6,
            borderLeft: '3px solid ' + (focus.includes(i) ? 'var(--accent)' : 'transparent'),
            background: focus.includes(i) ? 'var(--tint)' : undefined }}>{line}{'\n'}</span>
        ))}</code>
      </pre>
    </section>
  );
}

export default function ExtractView({ parameters, stepId, locale }: LessonViewProps) {
  // The lesson shell owns navigation. There is no timed playback or animation.
  const session = useSimulation(createExtractModel, { lastStep: stages.length - 1 });
  const { reset, setParameters, seek } = session ?? {};
  const total = parameters.total;
  useEffect(() => {
    if (typeof total !== 'number') return;
    // Establish the input baseline at zero so earlier stages remain reachable.
    reset?.();
    setParameters?.({ total });
    seek?.(Math.max(0, stages.findIndex(id => id === stepId)));
  }, [reset, setParameters, seek, total, stepId]);

  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const same = s.before === s.after;
  return (
    <figure style={{ margin: 0, color: 'var(--ink)' }}>
      <p aria-live="polite">{prompts[locale][s.step]}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBlock: 16 }}>
        <Listing title={vi ? 'Trước khi tách' : 'Before'} lines={original}
          focus={s.step === 3 ? [3] : [1, 2]} />
        <Listing title={vi ? 'Sau khi tách' : 'After'} lines={extracted}
          focus={s.step === 0 ? [] : s.step === 1 ? [0, 1, 2, 3, 4] : s.step === 2 ? [7] : [8]} />
      </div>
      <figcaption aria-live="polite" style={{ padding: 12, background: 'var(--tint)', borderRadius: 10 }}>
        <div>{vi ? 'Phí giao hàng' : 'Shipping fee'} = {s.fee}</div>
        <code>before({s.total}) = {s.before} · after({s.total}) = {s.after}</code>
        <div><strong>{same
          ? (vi ? 'Kết quả trùng khớp với đầu vào này.' : 'Results match for this input.')
          : (vi ? 'Kết quả khác nhau.' : 'Results differ.')}</strong></div>
      </figcaption>
    </figure>
  );
}

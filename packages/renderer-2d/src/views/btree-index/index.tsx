'use client';

import { useEffect, useMemo } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createBtreeModel, frames, type Inputs } from '@htw/simulation-engine/models/btree-index';
import { PlaybackControls } from '@htw/ui';
import { useSimulation } from '../../core/use-simulation';
import { usePrefersReducedMotion } from '../../core/prefers-reduced-motion';

type Frame = ReturnType<typeof frames>[number];
type Page = Frame['root'];
const labels = {
  vi: { group: 'Điều khiển mô phỏng', play: 'Phát', pause: 'Tạm dừng', back: 'Lùi một bước',
    forward: 'Tiến một bước', reset: 'Đặt lại', speed: 'Tốc độ' },
  en: { group: 'Playback', play: 'Play', pause: 'Pause', back: 'Step back',
    forward: 'Step forward', reset: 'Reset', speed: 'Speed' },
};

function layout(root: Page) {
  const nodes: { page: Page; x: number; y: number; width: number }[] = [];
  const edges: { x1: number; y1: number; x2: number; y2: number; child: Page }[] = [];
  const width = (page: Page) => 18 + 28 * page.keys.length;
  function span(page: Page): number {
    return Math.max(width(page) + 12, page.children.reduce((sum, child) => sum + span(child), 0));
  }
  function place(page: Page, left: number, y: number) {
    const x = left + span(page) / 2;
    nodes.push({ page, x, y, width: width(page) });
    for (const child of page.children) {
      edges.push({ x1: x, y1: y + 17, x2: left + span(child) / 2, y2: y + 59, child });
      place(child, left, y + 76);
      left += span(child);
    }
  }
  place(root, 0, 22);
  return { nodes, edges, width: span(root), height: Math.max(...nodes.map(n => n.y)) + 24 };
}

function Diagram({ frame, vi }: { frame: Frame; vi: boolean }) {
  const reduced = usePrefersReducedMotion();
  const { nodes, edges, width, height } = layout(frame.root);
  const description = nodes.map(({ page, y }) =>
    (vi ? 'Tầng ' : 'Level ') + (1 + (y - 22) / 76) + ' [' + page.keys.join(', ') + ']' +
    (frame.focus.includes(page) ? (vi ? ' đang chọn' : ' highlighted') : '')).join('. ');
  return <div style={{ overflowX: 'auto', marginBlock: 16 }}>
    <svg role="img" aria-label={vi ? 'Cây B+ theo tầng' : 'B+ tree by level'}
      viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: width, maxWidth: width * 1.35, margin: 'auto' }}>
      <desc>{description}</desc>
      {edges.map(({ child, ...line }, i) => {
        const active = frame.focus.includes(child);
        return <line key={i} {...line} stroke={active ? 'var(--accent)' : 'var(--line)'} strokeWidth={active ? 3 : 1.5} />;
      })}
      {nodes.map(({ page, x, y, width: w }, i) => {
        const active = frame.focus.includes(page);
        return <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-w / 2} y={-17} width={w} height={34} rx={page.children.length ? 15 : 4}
            fill={active ? 'var(--accent)' : page.children.length ? 'var(--tint)' : 'var(--surface)'}
            stroke={active ? 'var(--accent)' : 'var(--muted)'}/>
          {active && !reduced && <animate attributeName="opacity" from=".4" to="1" dur=".25s" />}
          {page.keys.map((key, j) => <text key={key} x={28 * (j - (page.keys.length - 1) / 2)}
            y={5} textAnchor="middle" fontSize={15} fontWeight={600}
            fill={active ? 'var(--on-accent)' : 'var(--ink)'}>{key}</text>)}
        </g>;
      })}
    </svg>
  </div>;
}

export default function BtreeView({ parameters, locale, stepId }: LessonViewProps) {
  const { order, insertion, query } = parameters as Record<keyof Inputs, number>;
  const sequence = useMemo(() => frames({ order, insertion, query }), [order, insertion, query]);
  const lastStep = sequence.length - 1;
  const session = useSimulation(createBtreeModel, { lastStep, dt: 1.4 });
  const { reset, setParameters, seek } = session ?? {};
  useEffect(() => {
    reset?.();
    setParameters?.({ order, insertion, query });
    if (stepId === 'insert') seek?.(1);
    if (stepId === 'search') seek?.(sequence.findIndex(f => f.event === 'route'));
    if (stepId === 'compare') seek?.(lastStep);
  }, [reset, setParameters, seek, stepId, order, insertion, query, sequence, lastStep]);

  if (!session) return null;
  const { position, state, isPlaying } = session;
  const end = position === lastStep;
  const vi = locale === 'vi';
  const message = {
    start: vi ? 'Cây ban đầu có 9 khóa. Nhấn Phát để chèn và tìm.' : 'Nine initial keys. Press Play to insert and search.',
    duplicate: vi ? 'Khóa đã có, giữ nguyên cây.' : 'Duplicate key. The tree stays unchanged.',
    insert: vi ? 'Lá còn chỗ cho khóa mới.' : 'The new key fits in the leaf.',
    overflow: vi ? 'Lá bị tràn. Bước tiếp theo sẽ tách lá.' : 'Leaf overflow. The next step splits the leaf.',
    splitLeaf: vi ? 'Tách lá và sao chép khóa nhỏ nhất của lá phải lên nút cha.' : 'Split the leaf and copy the right minimum to its parent.',
    splitBranch: vi ? 'Tách nút trong bị tràn và đưa khóa phân cách lên trên.' : 'Split the overflowing branch and promote its separator.',
    route: vi ? 'Đi sang phải khi bằng khóa phân cách.' : 'Go right on equality with a separator.',
    found: vi ? 'Tìm thấy tại lá.' : 'Found in the leaf.',
    missing: vi ? 'Không có khóa này trong lá đích.' : 'Key absent from the target leaf.',
  }[state.event];
  return <figure style={{ color: 'var(--ink)', margin: 0 }}>
    <strong>B+ · m = {order} · {vi ? 'Chèn' : 'Insert'} {insertion} → {vi ? 'Tìm' : 'Find'} {query}</strong>
    <Diagram frame={state} vi={vi} />
    <figcaption aria-live="polite" style={{ padding: 12, background: 'var(--tint)', borderRadius: 10, marginBottom: 12 }}>
      <p>{position + 1}/{lastStep + 1} · {message}</p>
      {state.focus.length > 0 && <p>{vi ? 'Nút được tô' : 'Highlighted'} · {state.focus.map(page =>
        '[' + page.keys.join(', ') + ']').join(state.event.startsWith('split') ? ' + ' : ' → ')}</p>}
      {end && <strong>{vi ? 'Số phép so sánh khóa' : 'Key comparisons'} · B+ {state.comparisons} / {vi ? 'Quét toàn bộ' : 'Full scan'} {state.scan}</strong>}
    </figcaption>
    <PlaybackControls labels={labels[locale]} playing={isPlaying} speed={session.speed}
      onPlayingChange={play => play ? (end ? session.replay() : session.play()) : session.pause()}
      onSpeedChange={session.setSpeed} onReset={session.reset}
      onStepBack={session.stepBack} onStepForward={session.stepForward}
      canStepBack={position > 0} canStepForward={!end} />
  </figure>;
}

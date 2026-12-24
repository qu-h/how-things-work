import { useId } from 'react';

export interface SequenceMessage {
  /** Absolute model position. Multiple messages may share one step. */
  step: number;
  from: string;
  to: string;
  label: string;
}

export interface SequenceDiagramProps {
  label: string;
  participants: readonly { id: string; label: string }[];
  messages: readonly SequenceMessage[];
  currentStep: number;
}

/** Supply participants left to right and messages in display order. Use short
 * localized labels. A scrollable SVG preserves text size on small screens.
 * Message endpoints reference participant IDs, including self-messages.
 */
export function SequenceDiagram({ label, participants, messages, currentStep }: SequenceDiagramProps) {
  const id = useId();
  const gap = Math.max(180, ...participants.map(p => p.label.length * 10 + 32),
    ...messages.map(m => m.label.length * 10 + 36));
  const width = Math.max(1, participants.length) * gap;
  const height = 64 + messages.length * 64;
  const lanes = new Map(participants.map((p, i) => [p.id, { ...p, x: gap * (i + 0.5) }]));
  return (
    <figure aria-label={label} style={{ margin: 0, overflowX: 'auto' }}>
      <svg width={width} height={height} role="img" aria-label={label}
        aria-describedby={id} fontSize={14} textAnchor="middle" fill="var(--ink)"
        style={{ display: 'block', margin: 'auto', maxWidth: 'none' }}>
        {Array.from(lanes.values(), lane => (
          <g key={lane.id}>
            <text x={lane.x} y={24} fontWeight={700}>{lane.label}</text>
            <line x1={lane.x} x2={lane.x} y1={34} y2={height - 8}
              stroke="var(--muted)" strokeDasharray="5 5" />
          </g>
        ))}
        {messages.map(({ from, to, step, label }, i) => {
          const a = lanes.get(from);
          const b = lanes.get(to);
          if (!a || !b) return null;
          const active = step === currentStep;
          const color = active ? 'var(--accent)' : 'var(--ink)';
          const direction = b.x > a.x ? 1 : -1;
          return (
            <g key={i} transform={`translate(0 ${48 + i * 64})`} fill={color}>
              {active && <rect width={width} height={58} rx={8} fill="var(--tint)" />}
              <text x={(a.x + b.x) / 2} y={20} fontWeight={active ? 700 : 400}>{label}</text>
              <path d={a === b ? `M${a.x} 28 h42 v18 h-42` : `M${a.x} 40 H${b.x}`}
                stroke={color} strokeWidth={active ? 3 : 1.5} fill="none" />
              <path d="M0 0 l-10 -5 v10 Z"
                transform={`translate(${b.x} ${a === b ? 46 : 40}) scale(${direction} 1)`} />
            </g>
          );
        })}
      </svg>
      <ol id={id}>
        {messages.map(({ from, to, label, step }, i) => (
          <li key={i} aria-current={step === currentStep ? 'step' : undefined}
            style={{ fontWeight: step === currentStep ? 700 : 400 }}>
            {lanes.get(from)?.label ?? from} → {lanes.get(to)?.label ?? to} — {label}
          </li>
        ))}
      </ol>
    </figure>
  );
}

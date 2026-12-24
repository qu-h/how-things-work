'use client';

import { useCallback, useEffect, useState } from 'react';
import { createSceneModel, type LessonViewProps, type SceneLesson, type SceneState } from '@htw/simulation-engine';
import { StepTimeline, useStepTimeline } from './timeline';

type Props = LessonViewProps & { scene: SceneLesson };
type Locale = LessonViewProps['locale'];

// Only matched, flat inline tags are special. Everything else stays a React text node.
export function Inline({ text }: { text: string }) {
  return text.split(/(<b>[^<>]*<\/b>|<em>[^<>]*<\/em>|<span class="term">[^<>]*<\/span>)/g)
    .map((part, i) => {
      if (!(i % 2)) return part;
      const value = part.slice(part.indexOf('>') + 1, part.lastIndexOf('<'));
      if (part.startsWith('<b>')) return <strong key={i}>{value}</strong>;
      if (part.startsWith('<em>')) return <em key={i}>{value}</em>;
      return <dfn key={i}>{value}</dfn>;
    });
}

const colors = ['var(--accent)', 'var(--focus)', 'var(--ink)', 'var(--muted)'];

type Targets = ReadonlyMap<string, () => void>;

type FrameProps = { scene: SceneLesson; locale: Locale; frameOnly: true; targets?: Targets | undefined };

function Diagram({ scene, state, locale, targets }: {
  scene: SceneLesson; state: SceneState; locale: Locale; targets?: Targets | undefined;
}) {
  const { entities, step } = state;
  const nodes = new Map(entities.map(e => [e.id, e]));
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const sync = () => setMotion(!query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);
  const color = (kind: string) => colors[Object.keys(scene.legend).indexOf(kind) % colors.length];
  const flows = step.flows.map(flow => {
    const points = flow.route.map(id => nodes.get(id)!);
    if (flow.bounce) points.push(...points.slice(0, -1).reverse());
    return { ...flow, points };
  });
  return <>
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox="0 0 720 320" style={{ width: '100%', minWidth: 480 }} role={targets ? 'group' : 'img'} aria-label={step.title[locale]}>
        {scene.links.map(([a,b], i) => {
          const start = nodes.get(a), end = nodes.get(b);
          return start && end && <line key={i} x1={start.x} y1={start.y} x2={end.x} y2={end.y}
            stroke="var(--line)" strokeWidth={2} />;
        })}
        {flows.map(({ points, kind, rate = 1 }, i) => {
          const path = 'M' + points.map(p => p.x + ',' + p.y).join(' L');
          return <g key={step.id + i} fill={color(kind)}>
            <path d={path} fill="none" stroke={color(kind)} strokeWidth={2} />
            {points.slice(1).map((end, j) => {
              const start = points[j]!;
              const dx = end.x - start.x, dy = end.y - start.y;
              const angle = Math.atan2(dy, dx) * 180 / Math.PI;
              return <path key={j} d="M-8,-6 L6,0 L-8,6 Z"
                transform={'translate(' + (start.x + dx * .58) + ' ' + (start.y + dy * .58) + ') rotate(' + angle + ')'} />;
            })}
            {motion && !paused && <circle r={6}><animateMotion path={path} dur={3 / rate + 's'} repeatCount="indefinite" /></circle>}
          </g>;
        })}
        {entities.map(({ id, x, y, label }) => {
          const active = step.highlighted?.includes(id) || step.added?.includes(id);
          const select = targets?.get(id);
          return <g key={id} transform={'translate(' + x + ' ' + y + ')'}
            {...(select && { role: 'button', tabIndex: 0, cursor: 'pointer', 'aria-label': label[locale],
              onClick: select, onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
              } })}>
            <rect x={-68} y={-24} width={136} height={48} rx={12}
              fill={active ? 'var(--tint)' : 'var(--surface)'}
              stroke={active ? 'var(--accent)' : 'var(--line)'} strokeWidth={active ? 3 : 2} />
            <text textAnchor="middle" y={6} fontSize={16} fill="var(--ink)">{label[locale]}</text>
          </g>;
        })}
      </svg>
    </div>
    {motion && <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]"
      onClick={() => setPaused(!paused)}>
      {paused ? (locale === 'vi' ? 'Chạy luồng' : 'Animate flows') : (locale === 'vi' ? 'Dừng luồng' : 'Stop flow motion')}
    </button>}
    <p className="text-sm">{entities.map(e => e.label[locale]).join(' · ')}</p>
    <ul aria-label={locale === 'vi' ? 'Chú giải luồng' : 'Flow legend'}>
      {flows.map(({ kind, points, caption }, i) => <li key={i}>
        <strong style={{ color: color(kind) }}>{scene.legend[kind]![locale]}</strong>
        {' · '}{points.map(p => p.label[locale]).join(' → ')} — {caption[locale]}
      </li>)}
    </ul>
  </>;
}

const notes = {
  warn: ['Lưu ý', 'Warning'], tip: ['Gợi ý', 'Tip'],
  insight: ['Nhận xét', 'Insight'], next: ['Tiếp theo', 'Next'],
};

export function SceneView(props: Props | FrameProps) {
  if ('frameOnly' in props) {
    return <Diagram scene={props.scene} state={createSceneModel(props.scene).state}
      locale={props.locale} targets={props.targets} />;
  }
  return <SceneTimeline {...props} />;
}

function SceneTimeline({ scene, locale, parameters, stepId }: Props) {
  const factory = useCallback(() => createSceneModel(scene), [scene]);
  const session = useStepTimeline(factory, scene.steps.length - 1, 8);
  const seek = session?.seek;
  const setParameters = session?.setParameters;
  // Reapplying an equivalent empty object would move the timeline's rewind baseline.
  const empty = Object.keys(parameters).length === 0;
  useEffect(() => { if (empty) setParameters?.({}); }, [empty, setParameters]);
  useEffect(() => {
    seek?.(Math.max(0, scene.steps.findIndex(s => s.id === stepId)));
  }, [scene, seek, stepId]);
  if (!session) return null;
  const { index, step } = session.state;
  const vi = locale === 'vi';
  const previous = scene.steps[index - 1];
  return <section className="space-y-3 text-[var(--ink)]">
    <StepTimeline session={session} locale={locale} />
    <h3 aria-live="polite" className="font-semibold">{step.chapter[locale]} · {step.title[locale]}</h3>
    <Diagram scene={scene} state={session.state} locale={locale} />
    <dl className="grid gap-2 sm:grid-cols-2">
      {scene.metrics.map(({ id, label, direction, unit, max }) => {
        const value = step.metrics[id], before = previous?.metrics[id];
        const delta = typeof value === 'number' && typeof before === 'number' ? value - before : 0;
        const good = direction === 'higher' ? delta > 0 : delta < 0;
        return <div key={id} className="rounded-lg bg-[var(--tint)] p-2">
          <dt>{label[locale]}</dt>
          <dd className="font-semibold">{typeof value === 'number' ? value + (unit ?? '') : value?.[locale] ?? '—'}
            {delta !== 0 && <span> {delta > 0 ? '↑' : '↓'} {Math.abs(delta)} {direction !== 'neutral' &&
              (good ? (vi ? 'tốt hơn' : 'better') : (vi ? 'kém hơn' : 'worse'))}</span>}
          </dd>
          {typeof value === 'number' && max !== undefined && <meter aria-label={label[locale]} max={max} value={value} />}
        </div>;
      })}
    </dl>
    {step.body.map((p, i) => <p key={i}><Inline text={p[locale]} /></p>)}
    {step.callout && <aside className="border-l-4 border-[var(--accent)] pl-3">
      <strong>{notes[step.callout.kind][vi ? 0 : 1]}</strong> — <Inline text={step.callout.text[locale]} />
    </aside>}
    <ul>{step.changes.map((c, i) => <li key={i}><Inline text={c[locale]} /></li>)}</ul>
  </section>;
}

export function makeSceneView(scene: SceneLesson) {
  return function LessonScene(props: LessonViewProps) {
    return <SceneView {...props} scene={scene} />;
  };
}

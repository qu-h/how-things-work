'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createObserverModel, observers } from '@htw/simulation-engine/models/observer-pattern';

const hints = {
  subscribe: ['Đăng ký A và B để nối chúng với Subject.', 'Subscribe A and B to connect them to the Subject.'],
  notify: ['Đổi điểm rồi gửi thông báo. Xem thứ tự nhận bên dưới.', 'Change the score and notify. Check delivery order below.'],
  unsubscribe: ['Hủy đăng ký A, đổi điểm và gửi lại.', 'Unsubscribe A, change the score and notify again.'],
  experiment: ['Đăng ký lại A. Ai sẽ nhận trước?', 'Subscribe A again. Who will receive first?'],
};

export default function ObserverView({ locale, parameters, stepId }: LessonViewProps) {
  const [session] = useState(createObserverModel);
  const [state, publish] = useState(session.state);
  const value = Number(parameters.value ?? 10);
  useEffect(() => {
    if (session.setParameters({ value }).ok) publish(session.state);
  }, [session, value]);
  useEffect(() => () => session.dispose(), [session]);

  const vi = locale === 'vi';
  const subscribe = vi ? 'Đăng ký' : 'Subscribe';
  const unsubscribe = vi ? 'Hủy đăng ký' : 'Unsubscribe';
  const notify = vi ? 'Gửi thông báo' : 'Notify';
  const none = vi ? 'Không có người nhận' : 'No recipients';
  const hint = hints[stepId as keyof typeof hints] ?? hints.subscribe;
  const button = 'rounded-lg border border-line px-3 py-2 hover:bg-tint';
  function act(action: () => void) {
    action();
    publish(session.state);
  }

  // Actions are discrete. The graph never animates or requires timed playback.
  return (
    <section className="space-y-3 text-ink">
      <p>{hint[vi ? 0 : 1]}</p>
      <figure>
        <svg aria-hidden="true" viewBox="0 0 420 172" className="mx-auto w-full max-w-lg">
          <rect x="137" y="4" width="146" height="46" rx="12" fill="var(--accent)" />
          <g textAnchor="middle" fontSize="16">
            <text x="210" y="33" fill="var(--on-accent)">Subject · {state.value}</text>
            {observers.map((id, i) => {
              const x = 70 + 140 * i;
              const order = state.active.indexOf(id);
              return (
                <g key={id}>
                  {order >= 0 && <g stroke="var(--accent)" strokeWidth="2" fill="none">
                    <path d={`M210 50 L${x} 86 v18 m-5 -6 l5 6 5 -6`} />
                  </g>}
                  <rect x={x - 64} y="106" width="128" height="60" rx="10"
                    fill={order >= 0 ? 'var(--tint)' : 'var(--surface)'}
                    stroke={order >= 0 ? 'var(--accent)' : 'var(--line)'} />
                  <text x={x} y="130" fill="var(--ink)">Observer {id}</text>
                  <text x={x} y="153" fontWeight="bold" fill="var(--ink)">{state.received[id] ?? '—'}</text>
                </g>
              );
            })}
          </g>
        </svg>
        <figcaption role="status">
          Subject ({state.value}) · {vi ? 'Thứ tự nhận' : 'Delivery order'} · {state.active.join(', ') || none}
          <br />{vi ? 'Điểm nhận gần nhất' : 'Last score received'} · {observers.map(id =>
            id + ': ' + (state.received[id] ?? '—')).join(' · ')}
        </figcaption>
      </figure>
      <div className="flex flex-wrap gap-2">
        {observers.map(id => (
          <button type="button" className={button} key={id} onClick={() => act(() => session.toggle(id))}>
            {state.active.includes(id) ? unsubscribe : subscribe} {id}
          </button>
        ))}
        <button type="button" className="rounded-lg bg-accent px-3 py-2 text-on-accent"
          onClick={() => act(() => session.stepTo(session.state.step + 1))}>{notify}</button>
        <button type="button" className={button} onClick={() => act(session.reset)}>
          {vi ? 'Đặt lại' : 'Reset'}
        </button>
      </div>
      <h3 className="font-bold">{vi ? 'Nhật ký · 8 thao tác gần nhất' : 'Event log · last 8 actions'}</h3>
      <ol role="log" className="rounded-lg bg-page p-3">
        {state.log.length === 0 && <li>{vi ? 'Chưa có thao tác' : 'No actions yet'}</li>}
        {state.log.map((event, index) => (
          <li key={index}>{event.kind === 'notify'
            ? `#${event.step} · ${notify} (${event.value}) → ${event.recipients.join(' → ') || none}`
            : (event.kind === 'subscribe' ? subscribe : unsubscribe) + ' ' + event.id}</li>
        ))}
      </ol>
    </section>
  );
}

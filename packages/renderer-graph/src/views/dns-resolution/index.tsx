'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDnsModel, lastDnsStep } from '@htw/simulation-engine/models/dns-resolution';
import { SequenceDiagram } from '../../core/sequence';
import { StepTimeline, useStepTimeline } from '../../core/timeline';

export default function DnsView({ locale, parameters }: LessonViewProps) {
  const warm = parameters.warm === true;
  const age = typeof parameters.age === 'number' ? parameters.age : 0;
  const session = useStepTimeline(createDnsModel, lastDnsStep({ warm, age }), 2);
  const reset = session?.reset;
  const setParameters = session?.setParameters;
  useEffect(() => {
    reset?.();
    setParameters?.({ warm, age });
  }, [reset, setParameters, warm, age]);

  if (!session) return null;
  const { messages, remaining, elapsed, step, hit } = session.state;
  const vi = locale === 'vi';
  const names = {
    stub: vi ? 'Máy khách' : 'Stub resolver',
    recursive: vi ? 'Bộ phân giải đệ quy' : 'Recursive resolver',
    root: vi ? 'Máy chủ gốc' : 'Root',
    tld: 'TLD .com',
    authority: vi ? 'Máy chủ có thẩm quyền' : 'Authoritative server',
  };
  const active = messages[step];
  const result = hit ? (vi ? 'Có trong bộ nhớ đệm' : 'Cache hit')
    : warm ? (vi ? 'Bản ghi đã hết hạn' : 'Expired entry') : (vi ? 'Bộ nhớ đệm trống' : 'Cold cache');
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, color: 'var(--ink)' }}>
      <strong>www.example.com · A</strong>
      <StepTimeline session={session} locale={locale} />
      <div role="status" style={{ padding: 12, background: 'var(--tint)', borderInlineStart: '4px solid var(--accent)' }}>
        <p>{vi ? 'Lúc truy vấn' : 'At query time'} · {result}</p>
        <strong>{active
          ? names[active.from] + ' → ' + names[active.to] + ' · ' + active.label
          : (vi ? 'Sau khi trả lời' : 'Since reply') + ' +' + elapsed + ' s'}</strong>
        <p>{vi ? 'TTL còn lại' : 'Remaining TTL'} · {remaining} s</p>
        <progress value={remaining} max={5} aria-label="TTL" style={{ accentColor: 'var(--accent)' }} />
        {elapsed > 0 && !remaining && <p>{vi
          ? 'Đã hết hạn. Lần tới cần truy vấn lại.'
          : 'Expired. The next request needs a fresh lookup.'}</p>}
      </div>
      <SequenceDiagram label={vi ? 'Trình tự phân giải DNS' : 'DNS resolution sequence'}
        participants={Object.entries(names).filter(([id]) => messages.some(m => m.from === id))
          .map(([id, label]) => ({ id, label }))}
        currentStep={step} messages={messages} />
    </section>
  );
}

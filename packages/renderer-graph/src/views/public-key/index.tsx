'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPublicKeyModel, lastStep } from '@htw/simulation-engine/models/public-key';
import { SequenceDiagram } from '../../core/sequence';
import { StepTimeline, useStepTimeline } from '../../core/timeline';

export default function PublicKeyView({ locale, parameters, stepId }: LessonViewProps) {
  const session = useStepTimeline(createPublicKeyModel, lastStep, 2);
  const { signing, 'wrong-key': wrongKey } = parameters;
  const reset = session?.reset;
  const setParameters = session?.setParameters;
  useEffect(() => {
    if (typeof signing === 'boolean' && typeof wrongKey === 'boolean') {
      reset?.();
      setParameters?.({ signing, wrongKey });
    }
  }, [signing, wrongKey, reset, setParameters]);

  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const name = (id: string) => id === 'Binh' ? 'Bình' : id;
  const key = (id: string, kind: 'private' | 'public') => vi
    ? `khóa ${kind === 'private' ? 'riêng' : 'công khai'} của ${name(id)}`
    : `${name(id)}’s ${kind} key`;
  const send = s.signing ? (vi ? 'Ký' : 'Sign') : (vi ? 'Mã hóa' : 'Encrypt');
  const receive = s.signing ? (vi ? 'Xác minh' : 'Verify') : (vi ? 'Giải mã' : 'Decrypt');
  const owner = s.owner;
  const messages = [
    { step: 0, from: owner, to: s.signing ? 'Binh' : 'An', label: vi ? 'Khóa công khai' : 'Public key' },
    { step: 1, from: 'An', to: 'An', label: send },
    { step: 2, from: 'An', to: 'Binh', label: s.signing
      ? (vi ? '9:00 + chữ ký' : '9:00 + signature') : (vi ? 'Bản mã' : 'Ciphertext') },
    { step: 3, from: 'Binh', to: 'Binh', label: receive },
  ];
  const observer = {
    waiting: vi ? 'Chưa có tin nhắn.' : 'No message yet.',
    signedText: vi ? 'Đọc được 9:00 và thấy chữ ký.' : 'Can read 9:00 and see the signature.',
    ciphertext: vi ? 'Chỉ thấy bản mã của tin nhắn.' : 'Sees only ciphertext for the message.',
  };
  const result = {
    pending: vi ? 'Đang chờ.' : 'Pending.',
    mismatch: vi ? 'Sai khóa. Thao tác thất bại.' : 'Wrong key. Operation failed.',
    verified: vi ? 'Chữ ký hợp lệ cho 9:00.' : 'Valid signature for 9:00.',
    decrypted: vi ? 'Đã giải mã được 9:00.' : 'Decrypted 9:00.',
  };
  return (
    <section style={{ color: 'var(--ink)', display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <p>{vi ? 'Mô hình giáo dục · Tin nhắn của An là 9:00.' : 'Educational model · An’s message is 9:00.'}</p>
      <p>{stepId === 'experiment'
        ? (vi ? 'Thử khóa của Chi rồi phát lại.' : 'Try Chi’s key and play again.')
        : (vi ? 'Người nghe lén sẽ đọc được gì ở bước 2?' : 'What can an eavesdropper read at step 2?')}</p>
      <div style={{ borderInlineStart: '4px solid var(--accent)', paddingInline: 12 }}>
        <strong>{send}</strong> · {key(owner, s.senderKey)}<br />
        <strong>{receive}</strong> · {key(s.selected, s.receiverKey)}
      </div>
      <SequenceDiagram label={vi ? 'Trao đổi giữa An và Bình' : 'Exchange between An and Bình'}
        participants={['An', 'Binh'].map(id => ({ id, label: name(id) }))}
        messages={messages} currentStep={s.step} />
      <div role="status" style={{ padding: 12, borderRadius: 10, background: 'var(--tint)' }}>
        <strong>{vi ? 'Người nghe lén' : 'Eavesdropper'}</strong> · {observer[s.observer]}<br />
        <strong>Bình</strong> · {result[s.result]}
      </div>
      <StepTimeline session={session} locale={locale} />
    </section>
  );
}

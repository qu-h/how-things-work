'use client';

import { useEffect, useEffectEvent } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createTlsModel, lastStep } from '@htw/simulation-engine/models/tls-handshake';
import { SequenceDiagram } from '../../core/sequence';
import { StepTimeline, useStepTimeline } from '../../core/timeline';

const story = [
  ['Alice mở bank.example. Nếu không dùng ECH, Eve thấy tên miền.', 'Alice opens bank.example. Without ECH, Eve sees the hostname.'],
  ['Đã có khóa nhưng chưa xác minh ngân hàng.', 'Keys are ready, but the bank is still unauthenticated.'],
  ['Eve thấy bản ghi mã hóa và siêu dữ liệu.', 'Eve sees encrypted records and metadata.'],
  ['Kiểm tra cả thời hạn. Mallory có thể sao chép chứng chỉ.', 'Check validity dates too. Mallory can copy the certificate.'],
  ['Nếu Mallory thay phần khóa, bản ghi thay đổi. Chữ ký sai thì phải dừng.',
    'If Mallory substitutes a share, the transcript changes. Stop on a signature mismatch.'],
  ['Thứ tự thông điệp cũng quan trọng.', 'Message order matters too.'],
  ['Alice có thể gửi yêu cầu ngay trong lượt này.', 'Alice can include her request in this flight.'],
  ['Hai lời chào, xác minh danh tính và kiểm tra toàn vẹn chỉ mất một vòng ở đây.',
    'The hellos, identity and integrity checks take one round trip here.'],
];

const notes = [
  ['Máy khách gửi phần khóa công khai tạm thời.', 'The client offers an ephemeral public key share.'],
  ['Máy chủ chọn tham số và gửi phần khóa của mình. Hai bên suy ra khóa bắt tay.',
    'The server selects parameters and returns its share. Both sides derive handshake keys.'],
  ['Máy chủ xác nhận các tùy chọn như giao thức ứng dụng.',
    'The server confirms options such as the application protocol.'],
  ['Máy khách kiểm tra chuỗi chứng chỉ và tên máy chủ.',
    'The client checks the certificate chain and server name.'],
  ['Máy khách kiểm tra chữ ký của máy chủ trên ngữ cảnh và bản băm các thông điệp trước.',
    'The client verifies the server signature over context and a hash of prior messages.'],
  ['Máy khách kiểm tra Finished của máy chủ để xác nhận khóa và tính toàn vẹn của phiên bắt tay.',
    'The client checks the server Finished for key confirmation and handshake integrity.'],
  ['Máy khách gửi Finished để máy chủ kiểm tra tương tự.',
    'The client sends its own Finished for the server to check.'],
  ['Máy khách gửi yêu cầu đầu tiên bằng khóa ứng dụng.',
    'The client sends its first request using an application traffic key.'],
];

export default function TlsView({ locale, parameters }: LessonViewProps) {
  const session = useStepTimeline(createTlsModel, lastStep, 3);
  const { protection, compare } = parameters;
  const setParameters = session?.setParameters;
  // Rebuild the seek baseline at zero so changing overlays never locks out earlier steps.
  const sync = useEffectEvent(() => {
    if (!session || typeof protection !== 'boolean' || typeof compare !== 'boolean') return;
    session.reset();
    session.setParameters({ protection, compare });
    session.seek(session.position);
  });
  useEffect(() => { sync(); }, [setParameters, protection, compare]);

  if (!session) return null;
  const { step, messages, roundTrips } = session.state;
  const vi = locale === 'vi';
  const names = { client: vi ? 'Máy khách' : 'Client', server: vi ? 'Máy chủ' : 'Server' };
  const labels = {
    clear: vi ? 'Bản rõ' : 'Cleartext',
    handshake: vi ? 'Mã hóa bằng khóa bắt tay' : 'Encrypted with handshake keys',
    application: vi ? 'Mã hóa bằng khóa ứng dụng' : 'Encrypted with application keys',
  };
  const active = messages[step]!;
  return (
    <section style={{ color: 'var(--ink)', display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <strong>TLS 1.3 · {vi ? 'Bắt tay đầy đủ' : 'Full handshake'}</strong>
      <StepTimeline session={session} locale={locale} />
      <div role="status" style={{ background: 'var(--tint)', padding: 12, borderInlineStart: '4px solid var(--accent)' }}>
        <strong>{names[active.from]} → {names[active.to]} · {active.label}</strong>
        {active.protection && <p>{labels[active.protection]}</p>}
        <p>{notes[step]?.[vi ? 0 : 1]}</p>
      </div>
      <p>{story[step]?.[vi ? 0 : 1]}</p>
      {step === 7 && <details>
        <summary>{vi ? 'Sau phiên kết nối' : 'After the connection'}</summary>
        <p>{vi ? 'Bí mật tạm được xóa. Khóa ký dài hạn riêng lẻ không tiết lộ phiên cũ. TLS 1.3 bỏ trao đổi khóa RSA và các bộ mã CBC.'
          : 'Ephemeral secrets are discarded. The signing key alone cannot reveal old sessions. TLS 1.3 removes RSA key transport and CBC suites.'}</p>
        <p>{vi ? 'Trao đổi khóa lai X25519 và ML-KEM-768 bổ sung bảo vệ trước rủi ro lượng tử. Chữ ký chứng chỉ là lựa chọn riêng.'
          : 'Hybrid X25519 and ML-KEM-768 exchange adds protection against quantum risks. Certificate signatures are a separate choice.'}</p>
        <button type="button" onClick={() => session.seek(4)}>
          {vi ? 'Xem lại bước xác minh chữ ký' : 'Review signature verification'}
        </button>
      </details>}
      {roundTrips && <aside>
        <strong>TLS 1.3 · {roundTrips.tls13} RTT / TLS 1.2 · {roundTrips.tls12} RTT</strong>
        <p>{vi
          ? 'Từ ClientHello đến khi máy khách có thể gửi yêu cầu. Với TLS 1.2 thông thường, máy khách còn phải chờ Finished của máy chủ sau khi gửi Finished của mình. Không tính TCP.'
          : 'From ClientHello until the client can send a request. In a conventional full TLS 1.2 handshake the client waits for the server Finished after sending its own. TCP setup excluded.'}</p>
      </aside>}
      <SequenceDiagram label={vi ? 'Trình tự TLS 1.3' : 'TLS 1.3 sequence'}
        participants={Object.entries(names).map(([id, label]) => ({ id, label }))}
        currentStep={step} messages={messages.map(m => ({
          ...m, label: m.protection ? m.label + (m.protection === 'clear' ? ' [P]' : ' [E]') : m.label,
        }))} />
      {active.protection && <p>{vi ? '[P] Bản rõ · [E] Đã mã hóa' : '[P] Plaintext · [E] Encrypted'}</p>}
    </section>
  );
}

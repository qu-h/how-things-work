import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const yes = t('Có', 'Yes');
const no = t('Không', 'No');
const unknown = t('Chưa xác minh', 'Unverified');
const shared = t('Người giữ khóa', 'Key holder');
const mac = { integrity: yes, private: no, origin: shared };
const aead = { ...mac, private: yes };

export const scene: SceneLesson = {
  id: 'tamper-seals',
  entities: [
    { id: 'alice', kind: 'client', label: t('Alice', 'Alice'), x: 90, y: 90 },
    { id: 'wire', kind: 'generic', label: t('Kênh truyền', 'Channel'), x: 350, y: 90 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 610, y: 90 },
    { id: 'ledger', kind: 'database', label: t('Sổ giao dịch', 'Ledger'), x: 610, y: 245 },
  ],
  links: [['alice', 'wire'], ['wire', 'bank'], ['bank', 'ledger']],
  legend: {
    risk: t('Cần kiểm tra', 'Needs review'),
    sealed: t('Có thẻ', 'Tagged'),
    check: t('Đối chiếu số', 'Sequence check'),
  },
  metrics: [
    { id: 'integrity', label: t('Phát hiện sửa đổi?', 'Changes detected?'), direction: 'neutral' },
    { id: 'private', label: t('Giữ kín số tiền?', 'Amount private?'), direction: 'neutral' },
    { id: 'origin', label: t('Xác thực được ai?', 'Origin assurance'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'privacy', chapter: t('Bối cảnh', 'Setup'),
      title: t('Chỉ mã hóa', 'Encryption alone'),
      body: [t('Alice gửi lệnh trả Bob 10 đô la. Ngân hàng đọc được 90 đô la sau khi lệnh bị sửa. Cách mã hóa này giữ kín nội dung nhưng thiếu kiểm tra toàn vẹn.',
        'Alice sends a payment of 10 dollars to Bob. The bank reads 90 dollars after a change in transit. This encryption keeps the amount private but provides no integrity check.')],
      changes: [t('~ Sai số tiền', '~ Wrong amount')],
      metrics: { integrity: no, private: yes, origin: unknown },
      visible: ['alice', 'wire', 'bank'], highlighted: ['wire'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'risk', caption: t('Sai số tiền', 'Wrong amount') },
      ],
    },
    {
      id: 'digest', chapter: t('Bối cảnh', 'Setup'),
      title: t('Giá trị băm công khai', 'Public digest'),
      body: [t('Lần này lệnh ở dạng rõ. Nếu cả lệnh và giá trị băm đều đến từ cùng một kênh chưa xác thực, ngân hàng thiếu mốc tin cậy để đối chiếu.',
        'This time the order travels in clear text. When both the order and its digest arrive over the same unauthenticated channel, the bank lacks a trusted reference.')],
      changes: [t('~ Lệnh và giá trị băm', '~ Order and digest')],
      metrics: { integrity: no, private: no, origin: unknown },
      visible: ['alice', 'wire', 'bank'], highlighted: ['wire'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'risk', caption: t('Lệnh và giá trị băm', 'Order and digest') },
      ],
    },
    {
      id: 'mac', chapter: t('Xác minh', 'Verification'),
      title: t('Dấu niêm phong có khóa', 'A keyed seal'),
      body: [t('Alice và ngân hàng dùng chung khóa bí mật. Ngân hàng tính lại mã xác thực thông điệp (MAC) trên lệnh nhận được và từ chối nếu thẻ không khớp.',
        'Alice and the bank share a secret key. The bank recomputes the message authentication code (MAC) over the received order and rejects a tag mismatch.')],
      changes: [t('~ Từ chối lệnh bị sửa', '~ Changed order rejected')],
      metrics: mac,
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'sealed', caption: t('Từ chối lệnh bị sửa', 'Changed order rejected') },
      ],
    },
    {
      id: 'design', chapter: t('Xác minh', 'Verification'),
      title: t('Chọn thiết kế đã kiểm chứng', 'Choose a reviewed design'),
      body: [t('Một công thức tự ghép khóa với dữ liệu chưa đủ để đảm bảo tính xác thực. Ngân hàng dừng xử lý cho đến khi có cơ chế chuẩn.',
        'A custom combination of key and data offers no established authenticity guarantee. The bank pauses processing until a standard mechanism is available.')],
      changes: [t('~ Chờ kiểm định', '~ Review pending')],
      metrics: { integrity: unknown, private: no, origin: unknown },
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'risk', caption: t('Chờ kiểm định', 'Review pending') },
      ],
    },
    {
      id: 'hmac', chapter: t('Xác minh', 'Verification'),
      title: t('Dùng HMAC', 'Use HMAC'),
      body: [t('HMAC dùng hai lớp băm với khóa được xử lý riêng cho từng lớp. Alice dùng thư viện chuẩn để tạo thẻ cho cả người nhận và số tiền.',
        'HMAC uses inner and outer hashing with distinct key processing for each layer. Alice uses a standard library to cover both recipient and amount.')],
      changes: [t('~ Bob và 10 đô la', '~ Bob and 10 dollars')],
      metrics: mac,
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'sealed', caption: t('Bob và 10 đô la', 'Bob and 10 dollars') },
      ],
    },
    {
      id: 'verify', chapter: t('Xác minh', 'Verification'),
      title: t('Kiểm tra thẻ an toàn', 'Verify tags safely'),
      body: [t('Ngân hàng dùng hàm xác minh của thư viện với phép so sánh thời gian hằng cho thẻ cùng độ dài. Điều này hạn chế rò rỉ thông tin qua thời gian phản hồi.',
        'The bank uses a library verifier with constant-time comparison for fixed-length tags. This limits information leakage through response timing.')],
      changes: [t('~ Thẻ sai bị từ chối', '~ Invalid tag rejected')],
      metrics: mac,
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'sealed', caption: t('Thẻ sai bị từ chối', 'Invalid tag rejected') },
      ],
    },
    {
      id: 'replay', chapter: t('Xác minh', 'Verification'),
      title: t('Lệnh số 41 trở lại', 'Order 41 returns'),
      body: [t('Thẻ cũ vẫn hợp lệ. Ngân hàng đã ghi nhận số 41 nên từ chối bản sao. Số thứ tự nằm trong dữ liệu được xác thực và chỉ được ghi nhận sau khi xác minh thành công.',
        'The old tag still verifies. The bank has recorded 41 so it rejects the duplicate. The sequence number is authenticated and recorded only after verification succeeds.')],
      changes: [t('~ Đã xử lý số 41', '~ Already processed 41')],
      metrics: mac,
      visible: ['alice', 'wire', 'bank', 'ledger'], highlighted: ['ledger'],
      flows: [
        { route: ['wire', 'bank'], kind: 'sealed', caption: t('Đã xử lý số 41', 'Already processed 41') },
        { route: ['bank', 'ledger'], kind: 'check', caption: t('Tra số đã nhận', 'Look up last number'), bounce: true },
      ],
    },
    {
      id: 'ordering', chapter: t('Xác minh', 'Verification'),
      title: t('Khi nào được dùng bản rõ?', 'When is plaintext safe to use?'),
      body: [t('Với giao thức cũ tạo thẻ rồi mới mã hóa, bộ nhận có thể phải giải mã trước khi kiểm tra thẻ. Giữ bản rõ trong bộ xác minh và xử lý lỗi thống nhất.',
        'Older protocols that authenticate then encrypt may require decryption before tag verification. Keep plaintext inside the verifier and handle failures uniformly.')],
      changes: [t('~ Chưa giao cho ứng dụng', '~ Withheld from application')],
      metrics: { integrity: unknown, private: yes, origin: unknown },
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'risk', caption: t('Chưa giao cho ứng dụng', 'Withheld from application') },
      ],
    },
    {
      id: 'aead', chapter: t('Xác minh', 'Verification'),
      title: t('Mã hóa có xác thực', 'Authenticated encryption'),
      body: [t('AEAD kết hợp bảo mật nội dung với xác thực. Ứng dụng chỉ nhận bản rõ khi xác minh thành công. Tiêu đề đi kèm có thể được xác thực mà vẫn công khai.',
        'AEAD combines confidentiality and authentication. The application gets plaintext only on successful verification. Associated headers can remain visible while authenticated.')],
      changes: [t('~ Lệnh số 42 hợp lệ', '~ Valid order 42')],
      metrics: aead,
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'sealed', caption: t('Lệnh số 42 hợp lệ', 'Valid order 42') },
      ],
    },
    {
      id: 'identity', chapter: t('Xác minh', 'Verification'),
      title: t('Ai giữ khóa?', 'Who holds the key?'),
      body: [t('Cả Alice và ngân hàng đều có thể tạo thẻ. Bên thứ ba không thể chỉ dựa vào thẻ để kết luận Alice là người gửi.',
        'Both Alice and the bank can produce tags. A third party cannot attribute the order to Alice from the tag alone.')],
      changes: [t('~ Hai bên cùng giữ khóa', '~ Two key holders')],
      metrics: aead,
      visible: ['alice', 'wire', 'bank'], highlighted: ['bank'],
      flows: [
        { route: ['alice', 'wire', 'bank'], kind: 'sealed', caption: t('Hai bên cùng giữ khóa', 'Two key holders') },
      ],
      callout: { kind: 'next', text: t('So sánh với chữ ký số trong phần khóa công khai.', 'Compare digital signatures in the public key module.') },
    },
    {
      id: 'recap', chapter: t('Xác minh', 'Verification'),
      title: t('Quyết định của ngân hàng', 'The bank’s decision'),
      body: [t('Ngân hàng xác minh AEAD rồi đối chiếu số thứ tự đã xác thực với sổ giao dịch. Bản sao lệnh 42 bị loại dù thẻ vẫn đúng.',
        'The bank verifies AEAD and checks the authenticated sequence number against its ledger. A duplicate of order 42 is discarded even though its tag verifies.')],
      changes: [t('~ Không trả tiền lần hai', '~ No second payment')],
      metrics: aead,
      visible: ['alice', 'wire', 'bank', 'ledger'], highlighted: ['ledger'],
      flows: [
        { route: ['wire', 'bank'], kind: 'sealed', caption: t('Không trả tiền lần hai', 'No second payment') },
        { route: ['bank', 'ledger'], kind: 'check', caption: t('Tra số đã nhận', 'Look up last number'), bounce: true },
      ],
    },
  ],
};

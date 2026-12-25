import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const delivery = ['bob', 'mirror', 'alice'];
const signed = { route: delivery, kind: 'file', caption: t('Tệp và chữ ký', 'File and signature') };
const trusted = { route: ['trust', 'alice'], kind: 'key', caption: t('Khóa công khai đã xác minh', 'Authenticated public key') };
const altered = (vi: string, en: string) => ({
  route: ['mallory', 'mirror', 'alice'], kind: 'risk', caption: t(vi, en),
});
const normal = [...delivery, 'trust'];
const bob = t('Bob', 'Bob');
const none = t('Không có', 'None');
const pending = t('Chưa kiểm tra', 'Unchecked');
const valid = t('Khớp', 'Match');
const clean = { authentic: valid, malloryChanges: t('Không', 'No'), signedBy: bob };
const unsigned = { authentic: pending, malloryChanges: t('Chưa rõ', 'Unknown'), signedBy: none };
const changed = t('Có', 'Yes');
const technique = t('Cơ chế', 'Mechanism');
const risk = t('Rủi ro', 'Risk');

export const scene: SceneLesson = {
  id: 'signatures',
  entities: [
    { id: 'bob', kind: 'generic', label: bob, x: 90, y: 110 },
    { id: 'mirror', kind: 'server', label: t('Máy chủ tải', 'Mirror'), x: 355, y: 110 },
    { id: 'alice', kind: 'client', label: t('Máy Alice', 'Alice’s PC'), x: 620, y: 110 },
    { id: 'vault', kind: 'generic', label: t('Két khóa', 'Key vault'), x: 90, y: 245 },
    { id: 'mallory', kind: 'attacker', label: t('Mallory', 'Mallory'), x: 355, y: 245 },
    { id: 'trust', kind: 'generic', label: t('Kho tin cậy', 'Trust store'), x: 620, y: 245 },
  ],
  links: [['bob', 'mirror'], ['mirror', 'alice'], ['mallory', 'mirror'], ['trust', 'alice'], ['vault', 'bob']],
  legend: { file: t('Phân phối', 'Delivery'), risk: t('Tệp thay thế', 'Replacement'), key: t('Xác thực', 'Authentication') },
  metrics: [
    { id: 'authentic', label: t('Kiểm tra chữ ký', 'Signature check'), direction: 'neutral' },
    { id: 'malloryChanges', label: t('Mallory sửa tệp', 'File changed by Mallory'), direction: 'neutral' },
    { id: 'signedBy', label: t('Khóa ký', 'Signing key'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'update', chapter: t('Bối cảnh', 'Setup'), title: t('Bản cập nhật của Bob', 'Bob’s update'),
      body: [t('Bob nhờ máy chủ bên ngoài phân phối phần mềm. Trước khi cài, Alice cần biết tệp có đúng là bản Bob phát hành hay không.',
        'Bob distributes software through an external mirror. Before installing, Alice needs to know whether the file is exactly what Bob released.')],
      changes: [t('+ Tệp chưa ký', '+ Unsigned file')], metrics: unsigned, visible: delivery,
      flows: [{ ...signed, caption: t('Chỉ có tệp', 'File alone') }],
    },
    {
      id: 'mirror', chapter: risk, title: t('Khi máy chủ tải không đáng tin', 'An untrusted mirror'),
      body: [t('Mallory thay cả tệp lẫn giá trị băm đăng bên cạnh. Hai thứ vẫn khớp nên phép so sánh này không xác nhận được nguồn phát hành.',
        'Mallory replaces both the file and the hash beside it. They still agree, so this comparison cannot establish the publisher.')],
      changes: [t('~ Tệp và giá trị băm cùng đổi', '~ File and hash both change')],
      metrics: { ...unsigned, malloryChanges: changed }, added: ['mallory'], flows: [altered('Tệp và mã băm mới', 'New file and hash')],
    },
    {
      id: 'sign', chapter: technique, title: t('Bob ký trước khi gửi', 'Bob signs before shipping'),
      body: [t('Trở lại bản gốc. Trong ví dụ RSA thu nhỏ, giá trị băm giả định là 123. Phép ký bằng khóa riêng cho 123²⁷⁵³ mod 3233 = 2746.',
        'Return to the original file. In this miniature RSA example the assumed digest is 123. Signing with the private key gives 123²⁷⁵³ mod 3233 = 2746.')],
      callout: { kind: 'warn', text: t('Phép tính này chỉ minh họa. Phần mềm thực cần thư viện và lược đồ ký chuẩn như RSA-PSS.',
        'This arithmetic is illustrative only. Real software needs a library and a standard scheme such as RSA-PSS.') },
      changes: [t('+ Chữ ký 2746', '+ Signature 2746')], metrics: { ...clean, authentic: pending },
      visible: delivery, highlighted: ['bob'], flows: [signed],
    },
    {
      id: 'verify', chapter: technique, title: t('Alice kiểm tra độc lập', 'Alice checks independently'),
      body: [t('Máy Alice đã có khóa công khai của Bob. Phép kiểm tra 2746¹⁷ mod 3233 cho 123, đúng bằng giá trị băm máy tự tính từ tệp.',
        'Alice’s computer already trusts Bob’s public key. The check gives 2746¹⁷ mod 3233 = 123, matching the digest computed locally from the file.')],
      changes: [t('+ Đối chiếu với 123', '+ Compare against 123')], metrics: clean, added: ['trust'], flows: [signed, trusted],
    },
    {
      id: 'byte', chapter: technique, title: t('Một byte thay đổi', 'One byte changes'),
      body: [t('Tệp vừa sửa có giá trị băm giả định là 124. Chữ ký cũ vẫn cho 123. Máy Alice dừng cài đặt vì hai giá trị khác nhau.',
        'The edited file has an illustrative digest of 124. The old signature still yields 123. Alice’s computer stops installation because the values differ.')],
      changes: [t('~ 124 khác 123', '~ 124 differs from 123')],
      metrics: { ...clean, authentic: t('Không khớp', 'Mismatch'), malloryChanges: t('Đã phát hiện', 'Detected') },
      added: ['mallory'], flows: [altered('Tệp sửa, chữ ký cũ', 'Edited file, old signature'), trusted],
    },
    {
      id: 'identity', chapter: risk, title: t('Khóa này của ai?', 'Whose key is it?'),
      body: [t('Chữ ký mới khớp với khóa Mallory gửi kèm. Kho tin cậy của Alice yêu cầu khóa của Bob nên máy từ chối bản này.',
        'The new signature matches the key supplied by Mallory. Alice’s trust store requires Bob’s key, so the computer rejects this release.')],
      changes: [t('~ Đổi cả khóa ký', '~ Signing key also changes')],
      metrics: { authentic: t('Chỉ khớp khóa lạ', 'Only matches unknown key'), malloryChanges: changed, signedBy: t('Mallory', 'Mallory') },
      highlighted: ['trust'], flows: [altered('Tệp, chữ ký và khóa lạ', 'File, signature and unknown key'), trusted],
    },
    {
      id: 'mac', chapter: t('So sánh', 'Comparison'), title: t('Ai có thể tạo dấu xác thực?', 'Who can create a tag?'),
      body: [t('Với mã xác thực thông điệp (MAC), cả hai bên biết bí mật đều tạo được mã. Ở đây Alice chỉ cần khóa công khai để kiểm tra bản gốc và có thể chuyển nó cho người khác kiểm tra.',
        'With a message authentication code (MAC), either party sharing the secret can make a tag. Here Alice can verify the original with a public key and pass it on for others to check.')],
      changes: [t('~ Trở lại bản Bob ký', '~ Back to Bob’s release')], metrics: clean, visible: normal, flows: [signed, trusted],
    },
    {
      id: 'stolen', chapter: risk, title: t('Khóa thật bị lộ', 'A compromised signing key'),
      body: [t('Nếu người khác dùng được khóa riêng của Bob, tệp ngoài quy trình phát hành vẫn có thể vượt qua phép kiểm tra.',
        'If someone else can use Bob’s private key, a file outside the release process can still pass verification.')],
      callout: { kind: 'warn', text: t('Chữ ký hợp lệ không bảo đảm phần mềm an toàn.', 'A valid signature does not guarantee safe software.') },
      changes: [t('~ Bob mất quyền kiểm soát khóa', '~ Bob loses control of the key')],
      metrics: { authentic: valid, malloryChanges: changed, signedBy: t('Khóa Bob bị lộ', 'Compromised Bob key') },
      added: ['mallory'], flows: [altered('Bản ký trái phép', 'Unauthorized signed release'), trusted],
    },
    {
      id: 'vault', chapter: t('Phòng vệ', 'Defense'), title: t('Thay khóa và giới hạn quyền ký', 'Replace the key and restrict signing'),
      body: [t('Bob thu hồi chứng thư cũ và tạo khóa mới trong mô-đun bảo mật phần cứng (HSM). Thiết bị chỉ trả chữ ký cho yêu cầu được phép. Alice cập nhật thông tin tin cậy.',
        'Bob revokes the old certificate and generates a new key in a hardware security module (HSM). It returns signatures only for authorized requests. Alice refreshes her trust information.')],
      changes: [t('+ Khóa mới trong HSM', '+ New key inside HSM')], metrics: { ...clean, signedBy: t('Khóa mới của Bob', 'Bob’s new key') },
      visible: normal, added: ['vault'], flows: [{ route: ['vault', 'bob'], kind: 'key', caption: t('Chỉ trả chữ ký', 'Signature only') }, signed, trusted],
    },
    {
      id: 'uses', chapter: t('Ứng dụng', 'Applications'), title: t('Ngoài bản cập nhật', 'Beyond updates'),
      body: [t('Hãy thay Bob bằng cơ quan cấp hộ chiếu và tệp bằng dữ liệu trên chip. Cổng kiểm tra cũng cần khóa tin cậy của bên cấp. Với chứng thư web, dữ liệu được ký gắn tên miền với khóa công khai.',
        'Imagine a passport issuer in Bob’s place and chip data in place of the file. A gate also needs a trusted issuer key. In a web certificate the signed data binds a domain to a public key.')],
      changes: [t('~ Sơ đồ giữ ví dụ phần mềm', '~ Diagram retains the software example')], metrics: clean,
      visible: normal, highlighted: ['alice'], flows: [signed, trusted],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Máy sẽ tin khóa nào trong tương lai?', 'Which key will the device trust in future?'),
      body: [t('Một lần kiểm tra đã xong không cần giữ bí mật tệp. Nhưng thiết bị còn nhận bản cập nhật nhiều năm phải kiểm tra chữ ký mới. Hãy lên kế hoạch sớm để thiết bị có thể chuyển sang chữ ký hậu lượng tử như ML-DSA.',
        'A completed signature check does not rely on keeping the file secret. Devices receiving updates for years still need to verify future releases. Plan early so they can move to post-quantum signatures such as ML-DSA.')],
      changes: [t('~ Xem lại khóa tin cậy', '~ Review the trusted key')], metrics: clean, highlighted: ['trust'], flows: [signed, trusted],
    },
  ],
};

import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const path = ['browser', 'relay', 'bank'];
const issued = [...path, 'ca'];
const chain = [...issued, 'root'];
const hello = { route: path, kind: 'hello', caption: t('Mở kết nối', 'Connect'), rate: 0.5 };
const proof = { route: ['bank', 'relay', 'browser'], kind: 'cert', caption: t('Chứng chỉ máy chủ', 'Server certificate') };
const sign = { route: ['ca', 'bank'], kind: 'cert', caption: t('Cấp cho ngân hàng', 'Issue to bank') };
const no = t('Chưa xác thực', 'Unverified');
const bare = { authentic: no, signedBy: null, certLifetime: null };
const valid = { authentic: t('Đúng tên', 'Name verified'), signedBy: t('CA tin cậy', 'Trusted CA'), certLifetime: t('200 ngày', '200 days') };
const shorter = { ...valid, certLifetime: t('47 ngày', '47 days') };

export const scene: SceneLesson = {
  id: 'certificates',
  entities: [
    { id: 'browser', kind: 'client', label: t('Trình duyệt', 'Browser'), x: 90, y: 160 },
    { id: 'relay', kind: 'generic', label: t('Trung gian', 'Relay'), x: 350, y: 160 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 615, y: 160 },
    { id: 'ca', kind: 'certificate', label: t('CA cấp phát', 'Issuing CA'), x: 615, y: 50 },
    { id: 'root', kind: 'certificate', label: t('Gốc tin cậy', 'Trusted root'), x: 350, y: 50 },
    { id: 'other', kind: 'certificate', label: t('CA khác', 'Other CA'), x: 615, y: 270 },
    { id: 'log', kind: 'database', label: t('Nhật ký CT', 'CT log'), x: 350, y: 270 },
    { id: 'lookalike', kind: 'server', label: t('Tên gần giống', 'Similar name'), x: 90, y: 270 },
  ],
  links: [['browser', 'relay'], ['relay', 'bank'], ['ca', 'bank'], ['root', 'ca'],
    ['other', 'bank'], ['bank', 'log'], ['browser', 'lookalike']],
  legend: { hello: t('Kết nối', 'Connection'), key: t('Khóa', 'Key'), cert: t('Chứng chỉ', 'Certificate'),
    check: t('Kiểm tra', 'Check') },
  metrics: [
    { id: 'authentic', label: t('Xác thực tên', 'Name verification'), direction: 'neutral' },
    { id: 'signedBy', label: t('Bên ký chứng chỉ máy chủ', 'Server certificate signer'), direction: 'neutral' },
    { id: 'certLifetime', label: t('Thời hạn ví dụ', 'Example lifetime'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'key', chapter: t('Bối cảnh', 'Setup'),
      title: t('Khóa này của ai?', 'Whose key is this?'),
      body: [t('Alice muốn tới bank.example. Hãy tưởng tượng trình duyệt chỉ nhận một khóa công khai. Bản thân khóa không cho biết tên miền nào được phép dùng nó.', 'Alice wants bank.example. Imagine a browser receiving just a public key. The key alone cannot tell it which domain may use it.')],
      changes: [],
      visible: path, metrics: bare, flows: [hello, { ...proof, kind: 'key', caption: t('Khóa ngân hàng', 'Bank key') }],
    },
    {
      id: 'swap', chapter: t('Rủi ro', 'Risk'),
      title: t('Khóa thay đổi giữa đường', 'The key changes in transit'),
      body: [t('Trong ví dụ thiếu xác thực, Mallory đưa ra khóa khác tại điểm trung chuyển. Dù liên lạc được mã hóa, trình duyệt có thể đang nói chuyện với nhầm bên.', 'In this unauthenticated example Mallory presents a different key at the relay. Even with encryption the browser could be talking to the wrong party.')],
      changes: [t('~ Khóa nhận được khác khóa gửi', '~ Received key differs from sent key')],
      highlighted: ['relay'], metrics: { ...bare, signedBy: t('Không ai', 'Nobody') },
      flows: [hello, { route: ['bank', 'relay'], kind: 'key', caption: t('Khóa ngân hàng', 'Bank key') },
        { route: ['relay', 'browser'], kind: 'key', caption: t('Khóa Mallory', 'Mallory’s key') }],
    },
    {
      id: 'binding', chapter: t('Xác thực', 'Authentication'),
      title: t('Tên miền nằm trong phần được ký', 'The domain is covered by the signature'),
      body: [t('Tổ chức cấp chứng chỉ (CA) ký lên dữ liệu gồm tên miền, khóa công khai và thời hạn. Thay khóa sẽ khiến chữ ký cũ không còn hợp lệ.', 'A certificate authority (CA) signs data including the domain, public key and validity period. Replacing the key invalidates the original signature.')],
      changes: [t('+ Chứng chỉ có chữ ký', '+ Signed certificate')],
      visible: issued, metrics: valid, flows: [sign, proof],
    },
    {
      id: 'control', chapter: t('Xác thực', 'Authentication'),
      title: t('Trước khi cấp chứng chỉ', 'Before issuance'),
      body: [t('Với giao thức ACME, phần mềm có thể chứng minh quyền kiểm soát tên miền qua một thử thách trên web hoặc DNS. CA kiểm tra kết quả trước khi cấp.', 'With the ACME protocol, software can demonstrate domain control through a web or DNS challenge. The CA checks the result before issuance.')],
      changes: [t('+ Kiểm tra quyền kiểm soát', '+ Domain control check')],
      highlighted: ['ca', 'bank'], metrics: valid, flows: [{ route: ['ca', 'bank'], kind: 'check', bounce: true, caption: t('Thử thách trên web', 'Web challenge') }],
    },
    {
      id: 'chain', chapter: t('Xác thực', 'Authentication'),
      title: t('Điểm tin cậy có sẵn', 'A preexisting trust anchor'),
      body: [t('CA trung gian ký chứng chỉ máy chủ. Trình duyệt kiểm tra chữ ký và các ràng buộc theo chuỗi tới gốc đã có trong kho tin cậy của mình.', 'An intermediate CA signs the server certificate. The browser checks signatures and constraints along a path to a root already in its trust store.')],
      changes: [t('+ Gốc tin cậy', '+ Trusted root')],
      visible: chain, metrics: valid, flows: [{ route: ['root', 'ca', 'bank'], kind: 'cert', caption: t('Hai liên kết ký', 'Two signing links') }, proof],
    },
    {
      id: 'alternate', chapter: t('Rủi ro', 'Risk'),
      title: t('Một đường tin cậy khác', 'Another trust path'),
      body: [t('Một CA khác cũng có thể cấp cho cùng tên miền nếu được tin cậy và được phép cấp cho tên đó. Sai sót của bên này cũng ảnh hưởng đến ngân hàng.', 'Another trusted CA may issue for the same domain if its constraints permit it. Its mistakes can affect the bank too.')],
      changes: [t('+ Thêm bên cấp đủ quyền', '+ Another eligible issuer')],
      added: ['other'], metrics: { ...valid, signedBy: t('CA khác', 'Other CA') }, flows: [{ ...sign, route: ['other', 'bank'] }, proof],
    },
    {
      id: 'diginotar', chapter: t('Rủi ro', 'Risk'),
      title: t('DigiNotar năm 2011', 'DigiNotar in 2011'),
      body: [t('Sau sự cố tại DigiNotar, chứng chỉ trái phép cho tên miền của Google xuất hiện trên đường truyền. Chrome phát hiện khóa không khớp với khóa dự kiến cho dịch vụ này.', 'After the DigiNotar compromise, an unauthorized certificate for Google appeared in transit. Chrome detected a mismatch with the keys expected for that service.')],
      changes: [t('~ Chứng chỉ cấp sai', '~ Misissued certificate')],
      visible: ['browser', 'relay'], metrics: { ...bare, authentic: t('Bị từ chối', 'Rejected'), signedBy: t('DigiNotar', 'DigiNotar') },
      flows: [{ route: ['relay', 'browser'], kind: 'cert', caption: t('Chứng chỉ trái phép', 'Unauthorized certificate') }],
    },
    {
      id: 'logs', chapter: t('Phòng vệ', 'Defense'),
      title: t('Phát hiện việc cấp bất thường', 'Spotting unexpected issuance'),
      body: [t('Các trình duyệt đã ngừng tin cậy DigiNotar. Ngày nay, ngân hàng có thể theo dõi nhật ký công khai Certificate Transparency (CT) để phát hiện chứng chỉ lạ mang tên mình.', 'Browsers withdrew trust in DigiNotar. Today a bank can monitor public Certificate Transparency (CT) logs for unexpected certificates bearing its name.')],
      changes: [t('+ Nhật ký công khai', '+ Public log')],
      visible: [...chain, 'log'], metrics: valid, flows: [proof, { route: ['bank', 'log'], kind: 'check', bounce: true, caption: t('Tra cứu theo tên', 'Monitor by name') }],
    },
    {
      id: 'lookalike', chapter: t('Rủi ro', 'Risk'),
      title: t('Đúng chứng chỉ, nhầm địa chỉ', 'Valid certificate, wrong destination'),
      body: [t('Alice mở bank-verify.example. Chứng chỉ hợp lệ cho địa chỉ này vẫn không chứng minh trang thuộc về bank.example. Hãy kiểm tra tên trước khi đăng nhập.', 'Alice opens bank-verify.example. A valid certificate for this address gives no assurance that bank.example operates it. Check the name before signing in.')],
      changes: [t('~ Đổi tên miền đích', '~ Destination domain changes')],
      visible: ['browser', 'lookalike'], metrics: { ...valid, authentic: t('Chỉ tên mới', 'New name only') },
      flows: [{ route: ['lookalike', 'browser'], kind: 'cert', caption: t('Cho tên khác', 'For a different name') }],
    },
    {
      id: 'lifetime', chapter: t('Phòng vệ', 'Defense'),
      title: t('Thời hạn ngắn hơn', 'Shorter lifetimes'),
      body: [t('Trở lại ngân hàng với chứng chỉ ví dụ có hạn 47 ngày. Thời gian sử dụng chứng chỉ cấp sai giảm xuống, nhưng ngân hàng phải gia hạn thường xuyên hơn.', 'Back at the bank, the example certificate lasts 47 days. This limits how long a misissued certificate can be used but requires more frequent renewal.')],
      changes: [t('~ Từ 200 xuống 47 ngày', '~ From 200 to 47 days')],
      visible: issued, metrics: shorter, flows: [sign, proof],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'),
      title: t('Từ tên đã nhập tới gốc tin cậy', 'From the typed name to the trusted root'),
      body: [t('Trình duyệt đối chiếu tên, kiểm tra thời hạn và chuỗi tin cậy. Trong bắt tay TLS, máy chủ còn phải chứng minh mình giữ khóa riêng tương ứng.', 'The browser checks the name, validity period and trust path. During the TLS handshake the server must also prove possession of the corresponding private key.')],
      changes: [t('+ Kiểm tra toàn bộ đường tin cậy', '+ Check the full trust path')],
      visible: chain, highlighted: ['root', 'browser'], metrics: shorter, flows: [hello, proof],
    },
  ],
};

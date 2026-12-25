import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const yes = t('Có', 'Yes'), no = t('Không', 'No');
const detected = t('Bị phát hiện', 'Detected');
type Reading = ReturnType<typeof t> | null;
const state = (goalsMet: number, eveReads: Reading, malloryChanges: Reading) =>
  ({ goalsMet, eveReads, malloryChanges });
const order: SceneFlow = { route: ['alice', 'net', 'bank'], kind: 'plain', caption: t('Trả Bob 10 đô la', 'Pay Bob $10') };
const copy: SceneFlow = { route: ['net', 'eve'], kind: 'plain', caption: order.caption };
const sealed = { ...order, kind: 'safe', caption: t('Lệnh được mã hóa', 'Encrypted order') };
const cipher = { ...copy, kind: 'safe', caption: t('Bản mã', 'Ciphertext') };
const first = { ...sealed, route: ['alice', 'net', 'mallory'], caption: t('10 đô la', '$10') };
const changed = { route: ['mallory', 'bank'], kind: 'risk', caption: t('90 đô la', '$90') };
const duplicate = { ...changed, caption: t('Bản trùng', 'Duplicate') };
const accepted = { ...sealed, caption: t('Nhận lệnh 41', 'Accept order 41') };
const rejected = { ...duplicate, caption: t('Bỏ bản trùng 41', 'Discard duplicate 41') };
const waiting = { ...sealed, route: ['alice', 'net'], caption: t('Đang chờ', 'Waiting') };
const excess = { route: ['load', 'bank'], kind: 'risk', caption: t('Quá tải', 'Overload'), rate: 3 };
const delivered = { ...sealed, route: ['alice', 'net', 'filter', 'bank'], caption: t('Đến đích', 'Delivered') };
const filtered = { ...excess, route: ['load', 'filter'], caption: t('Bị lọc', 'Filtered') };

export const scene: SceneLesson = {
  id: 'security-goals',
  entities: [
    { id: 'alice', kind: 'client', label: t('Alice', 'Alice'), x: 85, y: 150 },
    { id: 'net', kind: 'generic', label: t('Mạng', 'Network'), x: 290, y: 150 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 630, y: 150 },
    { id: 'eve', kind: 'attacker', label: t('Eve', 'Eve'), x: 290, y: 50 },
    { id: 'mallory', kind: 'attacker', label: t('Mallory', 'Mallory'), x: 460, y: 265 },
    { id: 'load', kind: 'device', label: t('Tải dư', 'Excess load'), x: 630, y: 265 },
    { id: 'filter', kind: 'server', label: t('Bộ lọc', 'Filter'), x: 460, y: 50 },
  ],
  links: [['alice', 'net'], ['net', 'bank'], ['net', 'eve'], ['net', 'mallory'], ['mallory', 'bank'],
    ['load', 'bank'], ['load', 'filter'], ['net', 'filter'], ['filter', 'bank']],
  legend: { plain: t('Bản rõ', 'Plaintext'), safe: t('Có bảo vệ', 'Protected'), risk: t('Rủi ro', 'Risk') },
  metrics: [
    { id: 'goalsMet', label: t('Mục tiêu đã xử lý', 'Goals addressed'), max: 5, direction: 'higher' },
    { id: 'eveReads', label: t('Eve đọc được?', 'Can Eve read?'), direction: 'neutral' },
    { id: 'malloryChanges', label: t('Can thiệp thành công?', 'Successful interference?'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'pay', chapter: t("Bối cảnh", "Setup"),
      title: t("Một lệnh thanh toán", "One payment"),
      body: [t("Alice yêu cầu ngân hàng trả Bob 10 đô la. Theo dõi nội dung, danh tính, số lần xử lý và khả năng chuyển lệnh.", "Alice asks the bank to pay Bob ten dollars. Track the contents, identity, processing count and delivery.")],
      changes: [t("+ Lệnh ban đầu", "+ Original order")],
      metrics: state(0, null, null), visible: ['alice', 'net', 'bank'], flows: [order],
    },
    {
      id: 'read', chapter: t("Quan sát", "Observation"),
      title: t("Ai đọc được?", "Who can read it?"),
      body: [t("Eve thấy cả tên Bob lẫn số tiền trên bản sao. Tính bí mật đòi hỏi chỉ những bên được phép mới đọc được nội dung.", "Eve sees Bob’s name and the amount on a copy. Confidentiality requires that only authorized parties can read the contents.")],
      changes: [t("+ Bản sao đọc được", "+ Readable copy")],
      metrics: state(0, yes, null), added: ['eve'], flows: [order, copy],
    },
    {
      id: 'encrypt', chapter: t("Quan sát", "Observation"),
      title: t("Giữ kín nội dung", "Keep contents private"),
      body: [t("Mã hóa khiến bản sao của Eve chỉ còn là bản mã. Bước này giả định hai đầu đã có khóa phù hợp.", "Encryption leaves Eve with ciphertext. This step assumes the endpoints already have suitable keys.")],
      changes: [t("+ Tính bí mật", "+ Confidentiality")],
      metrics: state(1, no, null), flows: [sealed, cipher],
    },
    {
      id: 'alter', chapter: t("Phân tích", "Analysis"),
      title: t("Số tiền không khớp", "Amount mismatch"),
      body: [t("Trong ví dụ thiếu kiểm tra toàn vẹn, ngân hàng nhận lệnh 90 đô la thay vì 10. Nội dung vẫn kín với Eve.", "In this example without integrity checks the bank receives an order for ninety dollars instead of ten. The contents remain private from Eve.")],
      changes: [t("+ Sai lệch số tiền", "+ Amount discrepancy")],
      metrics: state(1, no, yes), removed: ['eve'], added: ['mallory'], flows: [first, changed],
    },
    {
      id: 'integrity', chapter: t("Phân tích", "Analysis"),
      title: t("Kiểm tra toàn vẹn", "Verify integrity"),
      body: [t("Mã hóa có xác thực cho phép ngân hàng kiểm tra thẻ xác thực trước khi dùng dữ liệu. Lệnh bị sửa bị loại bỏ.", "Authenticated encryption lets the bank verify an authentication tag before using data. It discards the altered order.")],
      changes: [t("+ Tính toàn vẹn", "+ Integrity")],
      metrics: state(2, no, detected), flows: [first, { ...changed, caption: t('Loại lệnh đã sửa', 'Reject altered order') }],
    },
    {
      id: 'peer', chapter: t("Phân tích", "Analysis"),
      title: t("Đang nói chuyện với ai?", "Who is answering?"),
      body: [t("Nếu chưa kiểm tra danh tính đối tác, Alice có thể lập một kênh được bảo vệ tới nhầm người. Thẻ hợp lệ chỉ gắn dữ liệu với khóa đang dùng.", "Without peer verification Alice might establish a protected channel to the wrong party. A valid tag only binds data to the key in use.")],
      changes: [t("+ Đối tác chưa xác minh", "+ Unverified peer")],
      metrics: state(2, no, yes), highlighted: ['mallory'], flows: [{ ...first, caption: t('Sai đối tác', 'Wrong peer'), bounce: true }],
    },
    {
      id: 'identity', chapter: t("Phân tích", "Analysis"),
      title: t("Xác minh ngân hàng", "Verify the bank"),
      body: [t("Ứng dụng kiểm tra chuỗi chứng chỉ, tên máy chủ và bằng chứng máy chủ giữ khóa riêng tương ứng trước khi gửi lệnh.", "The app verifies the certificate chain, hostname and proof of possession of the corresponding private key before sending the order.")],
      changes: [t("+ Tính xác thực", "+ Authenticity")],
      metrics: state(3, no, detected), highlighted: ['bank'], flows: [{ ...sealed, bounce: true }],
    },
    {
      id: 'repeat', chapter: t("Phân tích", "Analysis"),
      title: t("Lệnh cũ vẫn hợp lệ", "An old order still validates"),
      body: [t("Hai bản yêu cầu giống nhau có thể cùng vượt qua kiểm tra xác thực ở tầng ứng dụng. Nếu không nhớ lệnh đã xử lý, ngân hàng có thể trả hai lần.", "Two identical requests can pass application authentication. Without a record of processed orders the bank may pay twice.")],
      changes: [t("+ Yêu cầu trùng", "+ Duplicate request")],
      metrics: state(3, no, yes), flows: [sealed, duplicate],
    },
    {
      id: 'fresh', chapter: t("Phân tích", "Analysis"),
      title: t("Mã giao dịch 41", "Transaction ID 41"),
      body: [t("Mã 41 nằm trong phần được xác thực. Ngân hàng ghi nhận mã cùng lúc với lần thanh toán đầu và không ghi nợ lần nữa khi nhận bản trùng.", "ID 41 is authenticated with the order. The bank records it atomically with the first payment and never debits again for the duplicate.")],
      changes: [t("+ Chống xử lý lặp", "+ Duplicate suppression")],
      metrics: state(4, no, detected), flows: [accepted, rejected],
    },
    {
      id: 'busy', chapter: t("Phân tích", "Analysis"),
      title: t("Ngân hàng quá tải", "Bank overloaded"),
      body: [t("Lưu lượng dư thừa chiếm hết năng lực xử lý. Lệnh hợp lệ vẫn phải chờ dù bốn kiểm tra trước đã có.", "Excess traffic consumes processing capacity. A valid order still waits despite the four earlier protections.")],
      changes: [t("+ Lưu lượng dư thừa", "+ Excess traffic")],
      metrics: state(4, no, no), removed: ['mallory'], added: ['load'], flows: [waiting, excess],
    },
    {
      id: 'filter', chapter: t("Phân tích", "Analysis"),
      title: t("Lọc trước khi xử lý", "Filter before processing"),
      body: [t("Bộ lọc phía trước ngân hàng hạn chế lưu lượng dư thừa. Năng lực dự phòng đủ để lệnh của Alice tới đích trong tình huống này.", "An upstream filter limits excess traffic. Spare capacity is sufficient for Alice’s order to reach the bank in this scenario.")],
      changes: [t("+ Tính sẵn sàng", "+ Availability")],
      metrics: state(5, no, no), added: ['filter'], flows: [delivered, filtered],
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Năm câu hỏi", "Five questions"),
      body: [t("Ai đọc được? Có gì bị sửa? Đối tác là ai? Lệnh đã được xử lý chưa? Dịch vụ có đáp ứng không? Mỗi câu hỏi cần bằng chứng riêng.", "Who can read it? Did anything change? Who is the peer? Was this order processed before? Is the service responsive? Each answer needs its own evidence.")],
      changes: [t("+ Năm mục tiêu đã xét", "+ Five goals reviewed")],
      metrics: state(5, no, no), removed: ['load'], flows: [delivered],
    },
  ],
};

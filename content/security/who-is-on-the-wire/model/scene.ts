import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const yes = t('Có', 'Yes'), no = t('Không', 'No');
const detected = t('Bị phát hiện', 'Detected');
type Reading = ReturnType<typeof t> | null;
const state = (hops: number, eveReads: Reading = null, malloryChanges: Reading = null) =>
  ({ hops, eveReads, malloryChanges });
const route = ['alice', 'wifi', 'isp', 'exchange', 'bank'];
const via = ['alice', 'wifi', 'mallory', 'isp', 'exchange', 'bank'];
const plain: SceneFlow = { route, kind: 'plain', caption: t('Tra số dư', 'Balance inquiry') };
const copy: SceneFlow = { route: ['wifi', 'eve'], kind: 'copy', caption: t('Bản rõ', 'Plaintext') };
const incoming: SceneFlow = { route: via.slice(0, 3), kind: 'plain', caption: t('Trả Bob 10 đô la', 'Pay Bob $10') };
const altered: SceneFlow = { route: via.slice(2), kind: 'change', caption: t('Trả Mallory 1.000 đô la', 'Pay Mallory $1,000') };
const sealed = { route, kind: 'safe', caption: t('Lệnh được bảo vệ', 'Protected order') };
const cipherCopy = { ...copy, caption: t('Bản mã', 'Ciphertext') };

export const scene: SceneLesson = {
  id: 'who-is-on-the-wire',
  entities: [
    { id: 'alice', kind: 'client', label: t('Alice', 'Alice'), x: 85, y: 60 },
    { id: 'wifi', kind: 'device', label: t('Wi-Fi quán', 'Café Wi-Fi'), x: 85, y: 175 },
    { id: 'isp', kind: 'server', label: t('Nhà mạng', 'Provider'), x: 355, y: 175 },
    { id: 'exchange', kind: 'generic', label: t('Điểm trao đổi', 'Exchange'), x: 625, y: 175 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 625, y: 60 },
    { id: 'eve', kind: 'attacker', label: t('Eve', 'Eve'), x: 85, y: 275 },
    { id: 'mallory', kind: 'attacker', label: t('Mallory', 'Mallory'), x: 355, y: 275 },
  ],
  links: [['alice', 'bank'], ['alice', 'wifi'], ['wifi', 'isp'], ['isp', 'exchange'], ['exchange', 'bank'],
    ['wifi', 'eve'], ['wifi', 'mallory'], ['mallory', 'isp']],
  legend: { plain: t('Bản rõ', 'Plaintext'), copy: t('Bản sao', 'Copy'), change: t('Đã sửa', 'Altered'), safe: t('Được bảo vệ', 'Protected') },
  metrics: [
    { id: 'hops', label: t('Chặng dự kiến', 'Planned hops'), direction: 'neutral', max: 5 },
    { id: 'eveReads', label: t('Eve đọc được?', 'Can Eve read?'), direction: 'neutral' },
    { id: 'malloryChanges', label: t('Sửa được nội dung?', 'Can content be altered?'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'message', chapter: t("Bối cảnh", "Setup"),
      title: t("Một yêu cầu ở quán cà phê", "A café request"),
      body: [t("Alice mở ứng dụng ngân hàng trên Wi-Fi của quán. Nhìn từ màn hình, cô chỉ thấy một cuộc trao đổi với ngân hàng.", "Alice opens her banking app on café Wi-Fi. Her screen shows a single exchange with the bank.")],
      changes: [t("+ Đường nối rút gọn", "+ Simplified path")],
      metrics: state(1), visible: ['alice', 'bank'], flows: [{ ...plain, route: ['alice', 'bank'], bounce: true }],
    },
    {
      id: 'route', chapter: t("Quan sát", "Observation"),
      title: t("Bốn chặng", "Four hops"),
      body: [t("Bộ định tuyến của quán chuyển yêu cầu đến nhà mạng. Điểm trao đổi lưu lượng nối tiếp đến mạng ngân hàng, được gộp với đích trong hình.", "The café router forwards the request to a provider. An exchange connects to the bank network, grouped with the destination here.")],
      changes: [t("+ Các bên trung chuyển", "+ Intermediaries")],
      metrics: state(4), added: ['wifi', 'isp', 'exchange'], flows: [plain],
    },
    {
      id: 'plain', chapter: t("Quan sát", "Observation"),
      title: t("Nội dung để ngỏ", "Exposed content"),
      body: [t("Để chuyển tiếp, thiết bị cần thông tin định tuyến. Trong ví dụ gửi bản rõ, một bên quan sát trên đường còn đọc được nội dung.", "Forwarders need routing information. In this plaintext example an observer on the path can also read the contents.")],
      changes: [t("+ Khả năng đọc bản rõ", "+ Readable plaintext")],
      metrics: state(4, yes), highlighted: ['isp'], flows: [plain],
    },
    {
      id: 'eve', chapter: t("Phân tích", "Analysis"),
      title: t("Eve chỉ quan sát", "Eve only observes"),
      body: [t("Giả sử Eve thấy một bản sao tại bộ định tuyến. Cô đọc yêu cầu mà không đổi đường đi hay nội dung. Chỉ ngồi cùng quán chưa đủ để có quyền quan sát này.", "Assume Eve sees a copy at the router. She reads the request without changing its route or contents. Sharing the café alone does not imply this access.")],
      changes: [t("+ Nhánh sao chép", "+ Copy branch")],
      metrics: state(4, yes), added: ['eve'], flows: [plain, copy],
    },
    {
      id: 'change', chapter: t("Phân tích", "Analysis"),
      title: t("Mallory can thiệp", "Mallory intervenes"),
      body: [t("Trong tình huống giả định, Mallory ở trên đường truyền. Một lệnh trả Bob 10 đô la đến ngân hàng với người nhận và số tiền khác.", "In this scenario Mallory is on the path. An order to pay Bob ten dollars reaches the bank with a different recipient and amount.")],
      changes: [t("+ Một chặng trung gian", "+ One extra hop")],
      metrics: state(5, yes, yes), added: ['mallory'], flows: [incoming, altered],
    },
    {
      id: 'pretend', chapter: t("Phân tích", "Analysis"),
      title: t("Sai đối tác", "Wrong peer"),
      body: [t("Mallory trả lời thay ngân hàng. Khi chưa xác minh máy chủ, màn hình đăng nhập quen thuộc không chứng minh được ai nhận dữ liệu.", "Mallory replies in place of the bank. Without server verification a familiar sign-in screen cannot establish who receives the data.")],
      changes: [t("+ Phản hồi giả", "+ False response")],
      metrics: state(5, yes, yes), highlighted: ['mallory'], flows: [{ ...incoming, caption: t('Phản hồi giả', 'Fake reply'), bounce: true }],
    },
    {
      id: 'drop', chapter: t("Phân tích", "Analysis"),
      title: t("Thư không đến", "No delivery"),
      body: [t("Mallory ngừng chuyển tiếp. Tuy đường dự kiến vẫn dài năm chặng, yêu cầu dừng trước khi tới ngân hàng.", "Mallory stops forwarding. The intended path still has five hops, but the request stops short of the bank.")],
      changes: [t("+ Điểm dừng", "+ Stopping point")],
      metrics: state(5, yes, yes), highlighted: ['mallory'], flows: [incoming],
    },
    {
      id: 'trust', chapter: t("Phân tích", "Analysis"),
      title: t("Giới hạn của lòng tin", "Limits of trust"),
      body: [t("Mạng nghiên cứu ban đầu kết nối một nhóm nhỏ. Trên Internet ngày nay, việc chuyển được gói tin không xác nhận danh tính người trả lời.", "Early research networks served small communities. On today’s Internet, successful forwarding does not establish the responder’s identity.")],
      changes: [t("+ Tuyến thông thường", "+ Ordinary path")],
      metrics: state(4, yes, null), removed: ['mallory'], flows: [plain, copy],
    },
    {
      id: 'https', chapter: t("Phân tích", "Analysis"),
      title: t("Bảo vệ hai đầu", "Protect both ends"),
      body: [t("HTTPS với kiểm tra chứng chỉ đúng tên giúp xác thực máy chủ. Dữ liệu bị sửa trên đường sẽ bị từ chối. Bên trung gian vẫn có thể làm gián đoạn kết nối.", "HTTPS with certificate and hostname validation authenticates the server. Altered records are rejected. An intermediary can still interrupt delivery.")],
      changes: [t("+ Phiên HTTPS", "+ HTTPS session")],
      metrics: state(5, no, detected), added: ['mallory'], flows: [{ ...sealed, route: via }, cipherCopy],
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Đường đi và nội dung", "Path and payload"),
      body: [t("Bỏ Mallory khỏi tuyến làm giảm một chặng. Eve vẫn thấy bản mã. Bảo vệ nội dung không che hết thời điểm và kích thước lưu lượng.", "Removing Mallory cuts one hop. Eve still sees ciphertext. Content protection can leave traffic timing and size visible.")],
      changes: [t("+ Tuyến ngắn có bảo vệ", "+ Protected shorter path")],
      metrics: state(4, no, detected), removed: ['mallory'], flows: [sealed, cipherCopy],
    },
  ],
};

import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const path = ['alice', 'net', 'shop'];
const watched = [...path, 'eve'];
const plain = { route: path, kind: 'letter', caption: t('Biểu mẫu', 'Form') };
const copy = { route: ['net', 'eve'], kind: 'letter', caption: t('Bản sao đọc được', 'Readable copy') };
const reply = { route: ['shop', 'net'], kind: 'letter', caption: t('Bản gốc', 'Original') };
const altered = { route: ['net', 'alice'], kind: 'changed', caption: t('Bản đã sửa', 'Modified copy') };
const sealed = { route: path, kind: 'sealed', bounce: true, caption: t('Hai chiều qua TLS', 'Both directions over TLS') };
const warning = t('Không an toàn', 'Not secure');
const yes = t('Có', 'Yes');
const exposed = { eveReads: yes, malloryChanges: null, addressBar: warning };
const unsafe = { ...exposed, malloryChanges: yes };
const safe = { eveReads: t('Không', 'No'), malloryChanges: t('Bị phát hiện', 'Detected'), addressBar: t('HTTPS', 'HTTPS') };

export const scene: SceneLesson = {
  id: 'http-in-the-clear',
  entities: [
    { id: 'alice', kind: 'client', label: t('Trình duyệt', 'Browser'), x: 90, y: 160 },
    { id: 'net', kind: 'generic', label: t('Mạng', 'Network'), x: 350, y: 160 },
    { id: 'shop', kind: 'server', label: t('Cửa hàng', 'Shop'), x: 620, y: 160 },
    { id: 'eve', kind: 'attacker', label: t('Eve', 'Eve'), x: 350, y: 55 },
    { id: 'target', kind: 'server', label: t('GitHub', 'GitHub'), x: 90, y: 270 },
    { id: 'ca', kind: 'certificate', label: t('Bên cấp', 'Issuer'), x: 620, y: 270 },
  ],
  links: [['alice', 'net'], ['net', 'shop'], ['net', 'eve'], ['alice', 'target'], ['shop', 'ca']],
  legend: { letter: t('Bản rõ', 'Cleartext'), sealed: t('Mã hóa', 'Encrypted'),
    changed: t('Can thiệp', 'Tampering'), issue: t('Cấp chứng chỉ', 'Issuance'), trace: t('Quan sát', 'Observation') },
  metrics: [
    { id: 'eveReads', label: t('Eve đọc được nội dung?', 'Can Eve read content?'), direction: 'neutral' },
    { id: 'malloryChanges', label: t('Sửa trên đường truyền', 'In-transit edits'), direction: 'neutral' },
    { id: 'addressBar', label: t('Thanh địa chỉ', 'Address bar'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'login', chapter: t('Bối cảnh', 'Setup'),
      title: t('Alice mở trang cửa hàng', 'Alice opens the shop'),
      body: [t('Trình duyệt xin trang đăng nhập qua HTTP. Mạng của quán chuyển tiếp cả yêu cầu lẫn trang trả về.', 'The browser requests a login page over HTTP. The café network carries both the request and the returned page.')],
      changes: [],
      visible: path, metrics: { ...exposed, eveReads: null }, flows: [{ ...plain, bounce: true, caption: t('Trang đăng nhập', 'Login page') }],
    },
    {
      id: 'form', chapter: t('Rủi ro', 'Risk'),
      title: t('Dấu chấm chỉ che màn hình', 'Dots only mask the screen'),
      body: [t('Eve quan sát được lưu lượng tại một điểm trung chuyển. Qua HTTP, phần thân yêu cầu vẫn chứa mật khẩu dù ô nhập chỉ hiện dấu chấm.', 'Eve can observe traffic at a relay. Over HTTP the request body still carries the password even when the field shows dots.')],
      changes: [t('+ Eve quan sát đường truyền', '+ Eve observes the path')],
      visible: watched, highlighted: ['eve'], metrics: exposed, flows: [plain, copy],
    },
    {
      id: 'cookie', chapter: t('Rủi ro', 'Risk'),
      title: t('Lần sau chỉ cần mã phiên', 'A session ID suffices next time'),
      body: [t('Cửa hàng lưu phiên và cấp cookie chứa mã tham chiếu. Mã còn hiệu lực có thể đại diện cho Alice nên việc lộ mã cũng nguy hiểm.', 'The shop stores a session and issues a cookie with its ID. A valid ID can represent Alice, so exposing it also puts her account at risk.')],
      changes: [t('~ Cookie thay cho mật khẩu', '~ Cookie replaces password')],
      metrics: exposed, flows: [{ ...plain, caption: t('Cookie phiên', 'Session cookie') }, copy],
    },
    {
      id: 'firesheep', chapter: t('Rủi ro', 'Risk'),
      title: t('Bài học từ Firesheep', 'The Firesheep lesson'),
      body: [t('Năm 2010, Firesheep cho thấy nguy cơ khi chỉ bảo vệ trang đăng nhập. Nếu cookie tiếp tục đi qua HTTP, phiên vẫn có thể bị lộ.', 'In 2010 Firesheep illustrated the danger of securing just the login page. A cookie sent over HTTP afterward still exposes the session.')],
      changes: [t('~ Theo dõi sau đăng nhập', '~ Observe after login')],
      highlighted: ['eve'], metrics: exposed, flows: [{ ...plain, caption: t('Sau đăng nhập', 'After login') }, copy],
    },
    {
      id: 'edit', chapter: t('Rủi ro', 'Risk'),
      title: t('Một trang, hai phiên bản', 'One page, two versions'),
      body: [t('Mallory kiểm soát điểm trung chuyển. HTTP thuần không giúp trình duyệt xác minh trang nhận được có giống bản cửa hàng gửi hay không.', 'Mallory controls the relay. Plain HTTP gives the browser no assurance that the page matches the version the shop sent.')],
      changes: [t('+ Phản hồi bị sửa', '+ Response altered')],
      highlighted: ['net'], metrics: unsafe, flows: [reply, altered],
    },
    {
      id: 'cannon', chapter: t('Rủi ro', 'Risk'),
      title: t('Great Cannon và tài nguyên nhúng', 'Great Cannon and embedded resources'),
      body: [t('Trong vụ Great Cannon năm 2015, một số trình duyệt nhận mã đã bị thay đổi qua HTTP rồi gửi nhiều yêu cầu tới GitHub. Nạn nhân có thể là một dịch vụ khác.', 'In the 2015 Great Cannon incident, some browsers received modified code over HTTP and sent repeated requests to GitHub. Another service could suffer the impact.')],
      changes: [t('+ Một dịch vụ khác chịu tải', '+ Another service receives traffic')],
      added: ['target'], metrics: unsafe, flows: [reply, altered, { route: ['alice', 'target'], kind: 'changed', caption: t('Yêu cầu ngoài ý muốn', 'Unintended requests') }],
    },
    {
      id: 'tls', chapter: t('Phòng vệ', 'Defense'),
      title: t('Cùng đường đi, có TLS', 'Same path with TLS'),
      body: [t('Trình duyệt xác thực máy chủ và thiết lập khóa qua TLS. Nếu dữ liệu được bảo vệ bị sửa, bên nhận từ chối dữ liệu đó.', 'The browser authenticates the server and establishes keys through TLS. The receiver rejects protected data if it has been altered.')],
      changes: [t('~ Chuyển sang HTTPS', '~ Switch to HTTPS')],
      visible: watched, metrics: safe, flows: [sealed],
    },
    {
      id: 'metadata', chapter: t('Giới hạn', 'Limits'),
      title: t('Dấu vết còn lại', 'Remaining clues'),
      body: [t('Eve vẫn thấy địa chỉ IP đích, thời điểm và lượng dữ liệu. Nhiều trang có thể dùng chung một IP nên địa chỉ này chưa xác định được trang cụ thể.', 'Eve still sees the destination IP, timing and traffic volume. Several sites may share an IP, so it need not identify a particular page.')],
      changes: [t('+ Quan sát siêu dữ liệu', '+ Observe metadata')],
      metrics: safe, flows: [sealed, { route: ['net', 'eve'], kind: 'trace', caption: t('IP và thời điểm', 'IP and timing') }],
    },
    {
      id: 'renew', chapter: t('Phòng vệ', 'Defense'),
      title: t('Gia hạn tự động', 'Automatic renewal'),
      body: [t('Let’s Encrypt cung cấp chứng chỉ miễn phí. Phần mềm giúp cửa hàng xin cấp và gia hạn tự động, giảm công vận hành HTTPS.', 'Let’s Encrypt offers free certificates. Software automates issuance and renewal for the shop, reducing the work of operating HTTPS.')],
      changes: [t('+ Bên cấp chứng chỉ', '+ Certificate issuer')],
      visible: [...path, 'ca'], metrics: safe, flows: [sealed, { route: ['ca', 'shop'], kind: 'issue', caption: t('Chứng chỉ mới', 'New certificate') }],
    },
    {
      id: 'warning', chapter: t('Phòng vệ', 'Defense'),
      title: t('Gặp lại HTTP', 'Back to HTTP'),
      body: [t('Khi mở lại địa chỉ HTTP, trình duyệt có thể cảnh báo kết nối không an toàn. Hãy dừng trước khi nhập thông tin riêng tư.', 'On returning to an HTTP address the browser may flag an insecure connection. Stop before entering private data.')],
      changes: [t('~ Trở lại HTTP', '~ Return to HTTP')],
      visible: watched, metrics: unsafe, flows: [{ ...plain, caption: t('Xin trang', 'Page request') }, copy],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'),
      title: t('Kiểm tra cả tên miền', 'Check the domain too'),
      body: [t('HTTPS bảo vệ đường truyền tới tên miền đã xác thực. Một cửa hàng gian dối vẫn có thể dùng HTTPS cho tên miền của họ.', 'HTTPS protects traffic to the authenticated domain. A dishonest shop can still use HTTPS for its own domain.')],
      changes: [t('~ Dùng lại HTTPS', '~ Restore HTTPS')],
      visible: path, metrics: safe, flows: [sealed],
    },
  ],
};

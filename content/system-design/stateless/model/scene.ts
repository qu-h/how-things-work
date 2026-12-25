import type { SceneLesson, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const no = t('Không', 'No');
const yes = t('Có', 'Yes');
const limited = t('Hạn chế', 'Limited');
const metrics = (ok: string, survive: SceneText | null, scale: SceneText | null, extra = 0) =>
  ({ ok: t(ok, ok), survive, scale, extra });
const pool = ['alice', 'lb', 'a', 'b', 'c'];
const send = (server: string, caption: SceneText, kind = 'request') =>
  ({ route: ['alice', 'lb', server], kind, caption });
const local = send('a', t('Đọc phiên tại A', 'Read session on A'));
const lost = (server: string) => send(server, t('Thiếu phiên', 'Session missing'), 'fail');
const read = (server: string) => ({
  route: ['alice', 'lb', server, 'sessions'], kind: 'lookup', bounce: true,
  caption: t('Tra mã phiên', 'Look up session ID'),
});
const avatar = (server: string) => ({
  route: [server, 'files'], kind: 'lookup', bounce: true, caption: t('Đọc ảnh', 'Read avatar'),
});
const upload = { route: ['a', 'files'], kind: 'write', rate: 0.5, caption: t('Lưu ảnh', 'Save avatar') };

export const scene: SceneLesson = {
  id: 'stateless',
  entities: [
    { id: 'alice', kind: 'client', label: t('Alice', 'Alice'), x: 75, y: 160 },
    { id: 'lb', kind: 'generic', label: t('Cân bằng tải', 'Balancer'), x: 245, y: 160 },
    { id: 'a', kind: 'server', label: t('Máy A', 'Server A'), x: 430, y: 55 },
    { id: 'b', kind: 'server', label: t('Máy B', 'Server B'), x: 430, y: 160 },
    { id: 'c', kind: 'server', label: t('Máy C', 'Server C'), x: 430, y: 265 },
    { id: 'sessions', kind: 'database', label: t('Kho phiên', 'Sessions'), x: 635, y: 90 },
    { id: 'files', kind: 'database', label: t('Kho tệp', 'Objects'), x: 635, y: 230 },
  ],
  links: [
    ['alice', 'lb'], ['lb', 'a'], ['lb', 'b'], ['lb', 'c'],
    ['a', 'sessions'], ['b', 'sessions'], ['c', 'sessions'],
    ['a', 'files'], ['b', 'files'], ['c', 'files'],
  ],
  legend: {
    request: t('Yêu cầu', 'Request'), fail: t('Thất bại', 'Failure'),
    lookup: t('Tra cứu', 'Lookup'), write: t('Ghi', 'Write'),
  },
  metrics: [
    { id: 'ok', label: t('Lượt thành công', 'Successful requests'), direction: 'neutral' },
    { id: 'survive', label: t('Chịu được mất A', 'Survives loss of A'), direction: 'neutral' },
    { id: 'scale', label: t('Tự do chia tải', 'Flexible scaling'), direction: 'neutral' },
    { id: 'extra', label: t('Thời gian tra phiên', 'Session lookup cost'), unit: ' ms', direction: 'lower' },
  ],
  steps: [
    {
      id: 'login', chapter: t("Bối cảnh", "Setup"),
      title: t("Alice đăng nhập", "Alice signs in"),
      body: [t("A lưu phiên gồm danh tính và hai món trong giỏ. Trình duyệt chỉ giữ mã phiên trong cookie.", "A keeps the identity and two cart items in memory. The browser holds only a session ID in a cookie.")],
      changes: [t("+ Tạo phiên trên A", "+ Session created on A")],
      visible: pool, highlighted: ['a'], flows: [local], metrics: metrics('1 / 1', null, null),
    },
    {
      id: 'rotate', chapter: t("Sự cố", "Problem"),
      title: t("Đổi máy, mất dấu phiên", "Another server loses the trail"),
      body: [t("Bộ cân bằng tải lần lượt chọn A, B và C. B và C nhận đúng mã nhưng không có bản ghi tương ứng.", "The balancer cycles through A, B and C. B and C receive the right ID but have no matching record.")],
      changes: [t("− Hai lượt phải đăng nhập lại", "− Two requests prompt for login")],
      flows: [local, lost('b'), lost('c')], metrics: metrics('1 / 3', no, no),
    },
    {
      id: 'sticky', chapter: t("Giải pháp", "Solution"),
      title: t("Ghim Alice vào A", "Pin Alice to A"),
      body: [t("Bộ cân bằng tải luôn chọn A cho Alice. Cả ba lượt đều tìm thấy giỏ khi A còn hoạt động.", "The balancer always picks A for Alice. All three requests find the cart while A stays up.")],
      changes: [t("~ Ba lượt cùng đến A", "~ All three requests go to A")],
      highlighted: ['a'], flows: [{ ...local, rate: 3 }], metrics: metrics('3 / 3', no, limited),
      callout: { kind: 'warn', text: t("Nhiều người cùng bị ghim vào A có thể làm A quá tải.", "Too many users pinned to A can overload it.") },
    },
    {
      id: 'crash', chapter: t("Sự cố", "Problem"),
      title: t("A ngừng hoạt động", "A goes offline"),
      body: [t("B nhận cả ba lượt tiếp theo. Bộ nhớ của A đã mất nên Alice thấy giỏ trống và phải đăng nhập lại.", "B takes the next three requests. With A’s memory gone, Alice sees an empty cart and must sign in again.")],
      changes: [t("− Mất bản ghi duy nhất", "− Only session record lost")],
      removed: ['a'], flows: [lost('b')], metrics: metrics('0 / 3', no, limited),
    },
    {
      id: 'shared', chapter: t("Giải pháp", "Solution"),
      title: t("Tách phiên khỏi máy xử lý", "Move sessions out of the servers"),
      body: [t("Thử lại từ lúc đăng nhập với kho phiên chung. Mỗi máy dùng mã trong cookie để đọc cùng một giỏ, tốn thêm 1 ms mỗi lượt.", "Restart at login with shared storage. Every server uses the cookie ID to read the same cart at an extra 1 ms per request.")],
      changes: [t("+ Kho phiên dùng chung", "+ Shared session store")],
      added: ['a', 'sessions'], flows: [read('a'), read('b'), read('c')], metrics: metrics('3 / 3', yes, yes, 1),
    },
    {
      id: 'failover', chapter: t("Kết quả", "Outcome"),
      title: t("Mất A lần nữa", "Lose A again"),
      body: [t("B và C vẫn đọc được hai món từ kho phiên. Có thể thay A mà không cần chuyển phiên từ máy cũ.", "B and C still retrieve both items. Replacing A requires no session transfer from the old machine.")],
      changes: [t("− A rời nhóm máy", "− A leaves the pool")],
      removed: ['a'], flows: [read('b'), read('c')], metrics: metrics('3 / 3', yes, yes, 1),
    },
    {
      id: 'token', chapter: t("Kỹ thuật", "Technique"),
      title: t("Mang theo bằng chứng danh tính", "Carry proof of identity"),
      body: [t("Mỗi yêu cầu mang một token có chữ ký. Máy nhận kiểm tra chữ ký và thời hạn tại chỗ. Giỏ hàng vẫn cần nơi lưu riêng.", "Each request carries a signed token. The receiving server checks its signature and expiry locally. The cart still needs separate storage.")],
      changes: [t("− Bỏ lượt tra phiên", "− Session lookup removed")],
      visible: pool, flows: pool.slice(2).map(id => send(id, t('Kiểm tra token', 'Verify token'))), metrics: metrics('3 / 3', yes, yes),
      callout: { kind: 'warn', text: t("Thu hồi token trước hạn có thể cần thêm trạng thái dùng chung.", "Early revocation may require shared state.") },
    },
    {
      id: 'disk', chapter: t("Sự cố", "Problem"),
      title: t("Ảnh chỉ có trên A", "Only A has the avatar"),
      body: [t("Alice tải ảnh lên đĩa của A. Cả ba máy nhận ra Alice nhưng chỉ A có tệp để trả về.", "Alice uploads an avatar to A’s disk. All three servers recognize her but only A can return the file.")],
      changes: [t("− B và C thiếu ảnh", "− B and C lack the file")],
      flows: [send('a', t('Có ảnh', 'File found')), ...['b', 'c'].map(id => send(id, t('Thiếu ảnh', 'File missing'), 'fail'))], metrics: metrics('1 / 3', no, no),
    },
    {
      id: 'objects', chapter: t("Giải pháp", "Solution"),
      title: t("Ảnh trong kho đối tượng", "An avatar in object storage"),
      body: [t("A ghi tệp vào kho dùng chung. Sau khi ghi xong, B và C dùng cùng khóa đối tượng để lấy ảnh.", "A writes the file to shared storage. Once the write completes, B and C retrieve it with the same object key.")],
      changes: [t("+ Cả ba máy truy cập được ảnh", "+ All servers can access the avatar")],
      added: ['files'], flows: [upload, avatar('b'), avatar('c')], metrics: metrics('3 / 3', yes, yes),
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Có thể thay từng máy", "Replace any server"),
      body: [t("Trong cấu hình cuối, máy ứng dụng tra phiên ở kho phiên và lấy ảnh từ kho đối tượng. Máy mới chỉ cần truy cập được cả hai kho.", "In the final design, servers look up sessions and fetch avatars from separate stores. A replacement needs access to both.")],
      changes: [t("~ Dùng lại kho phiên", "~ Restore session lookups")],
      added: ['sessions'], flows: [read('b'), avatar('b')], metrics: metrics('3 / 3', yes, yes, 1),
    },
  ],
};

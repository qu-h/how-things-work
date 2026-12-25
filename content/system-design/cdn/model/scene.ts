import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const metrics = (lon: number, syd: number, origin: number, hitRate: number) =>
  ({ lon, syd, origin, hitRate });
const trip = (route: string[], kind: string, caption: ReturnType<typeof t>, rate = 1): SceneFlow =>
  ({ route, kind, caption, rate, bounce: true });
const cities = ['london', 'sydney', 'direct'];
const direct = cities.slice(0, 2).map(city =>
  trip([city, 'direct'], 'fetch', t('Lấy trực tiếp', 'Direct fetch')));
const edges = ['west', 'east'];
const hit = t('Có bản sao', 'Cached copy');
const london = trip(['london', 'west'], 'hit', hit);
const sydney = trip(['sydney', 'east'], 'hit', hit);
const warm = [london, sydney];
const fill = t('Nạp bản sao', 'Fill cache');
const miss = trip(['sydney', 'east', 'origin'], 'fetch', fill, 0.6);
const cart = trip(['london', 'west', 'origin'], 'private', t('Xem giỏ hàng', 'View cart'), 0.5);
const shield = [
  ...warm,
  trip(['london', 'west', 'shield'], 'fetch', fill, 0.7),
  trip(['sydney', 'east', 'shield'], 'fetch', fill, 0.7),
  trip(['shield', 'protected'], 'fetch', t('Lấy một bản', 'Fetch once'), 0.4),
];

export const scene: SceneLesson = {
  id: 'cdn',
  entities: [
    { id: 'london', kind: 'client', label: t('Luân Đôn', 'London'), x: 75, y: 65 },
    { id: 'sydney', kind: 'client', label: t('Sydney', 'Sydney'), x: 75, y: 255 },
    { id: 'west', kind: 'cache', label: t('Biên Anh', 'UK edge'), x: 265, y: 65 },
    { id: 'east', kind: 'cache', label: t('Biên Úc', 'AU edge'), x: 265, y: 255 },
    { id: 'shield', kind: 'cache', label: t('Đệm giữa', 'Shield'), x: 450, y: 160 },
    // Select one origin variant per topology so inactive links stay hidden.
    ...['direct', 'origin', 'protected'].map(id => ({
      id, kind: 'server' as const, label: t('Gốc Virginia', 'Virginia'), x: 640, y: 160,
    })),
  ],
  links: [
    ['london', 'direct'], ['sydney', 'direct'], ['london', 'west'], ['sydney', 'east'],
    ['west', 'origin'], ['east', 'origin'], ['west', 'shield'], ['east', 'shield'], ['shield', 'protected'],
  ],
  legend: {
    fetch: t('Lấy từ tầng sau', 'Upstream fetch'), hit: t('Trúng đệm', 'Cache hit'),
    private: t('Nội dung riêng', 'Private content'),
  },
  metrics: [
    { id: 'lon', label: t('Luân Đôn', 'London'), unit: ' ms', max: 210, direction: 'lower' },
    { id: 'syd', label: t('Sydney', 'Sydney'), unit: ' ms', max: 210, direction: 'lower' },
    { id: 'origin', label: t('Tải tại gốc (lượt/giây)', 'Origin load (req/s)'), max: 9000, direction: 'lower' },
    { id: 'hitRate', label: t('Tỷ lệ trúng', 'Hit rate'), unit: '%', max: 100, direction: 'higher' },
  ],
  steps: [
    {
      id: 'distance', chapter: t("Vấn đề", "Problem"),
      title: t("Hai thành phố, một máy chủ gốc", "Two cities, one origin"),
      body: [t("Mọi ảnh đều đến từ Virginia. Trong ví dụ này, một lượt ở Sydney mất 210 ms, còn ở Luân Đôn mất 80 ms.", "Every image comes from Virginia. A request takes 210 ms in Sydney and 80 ms in London in this example.")],
      changes: [t("+ Gốc nhận 9.000 lượt mỗi giây", "+ Origin handles 9,000 requests per second")],
      visible: cities, flows: direct, metrics: metrics(80, 210, 9000, 0),
    },
    {
      id: 'assets', chapter: t("Quan sát", "Observation"),
      title: t("Cùng một ảnh cho nhiều người", "One image for many visitors"),
      body: [t("Hai trang có giỏ hàng khác nhau nhưng dùng chung biểu trưng. Hiện mỗi lần tải ảnh đều phải đi xa.", "Two pages show different carts but share a logo. Every logo request still makes the long trip.")],
      changes: [t("~ Xét riêng ảnh dùng chung", "~ Focus on the shared image")],
      highlighted: ['direct'], flows: direct, metrics: metrics(80, 210, 9000, 0),
    },
    {
      id: 'edges', chapter: t("Giải pháp", "Solution"),
      title: t("Đưa bản sao đến gần người xem", "Move copies closer"),
      body: [t("Mạng phân phối nội dung (CDN) đặt máy chủ biên gần người dùng. Cứ 100 lượt thì 90 lượt được trả ngay tại biên. Khi thiếu ảnh, biên hỏi gốc.", "A content delivery network (CDN) places edge servers near viewers. Edges serve 90 in 100 requests locally and fetch missing images from the origin.")],
      changes: [t("+ Hai máy biên giảm tải tại gốc", "+ Two edges reduce origin traffic")],
      removed: ['direct'], added: [...edges, 'origin'], flows: [...warm, miss], metrics: metrics(12, 15, 900, 90),
    },
    {
      id: 'cold', chapter: t("Kỹ thuật", "Technique"),
      title: t("Biên Sydney vừa khởi động", "Sydney starts cold"),
      body: [t("Biên ở Úc phải hỏi gốc để nạp ảnh lần đầu. Trong lúc nhiều tệp đang được nạp, độ trễ minh họa ở Sydney tăng lên 95 ms.", "The Australian edge fetches missing images on first use. While many files are filling the cache, Sydney latency rises to 95 ms.")],
      changes: [t("~ Luân Đôn vẫn có bản sao", "~ London stays warm")],
      highlighted: ['east'], flows: [london, miss], metrics: metrics(12, 95, 2400, 70),
    },
    {
      id: 'stale', chapter: t("Vấn đề", "Problem"),
      title: t("Ảnh cũ vẫn còn hạn", "An old logo is still fresh"),
      body: [t("Gốc thay logo.png nhưng hai biên vẫn có thể dùng ảnh cũ trong thời hạn một ngày. Lượt trúng nhanh vẫn có thể trả sai phiên bản mong muốn.", "The origin replaces logo.png. Both edges can still reuse the old image within its one-day freshness lifetime. A fast hit can deliver yesterday’s logo.")],
      changes: [t("~ Cùng địa chỉ, nội dung mới tại gốc", "~ New bytes at the same origin URL")],
      highlighted: edges, flows: warm, metrics: metrics(12, 15, 900, 90),
      callout: { kind: 'warn', text: t("Xóa bản sao ở biên không xóa bản đã lưu trong trình duyệt.", "Purging edges does not clear browser caches.") },
    },
    {
      id: 'version', chapter: t("Giải pháp", "Solution"),
      title: t("Đổi tên theo nội dung", "Name files by content"),
      body: [t("Trang HTML mới trỏ đến logo.3f9a.png. Biên phải lấy tên mới lần đầu, sau đó có thể lưu một năm nếu tệp không đổi.", "Updated HTML points to logo.3f9a.png. The first request fills the new key. Later requests can reuse it for a year if the file is immutable.")],
      changes: [t("+ Địa chỉ riêng cho từng phiên bản", "+ A distinct URL for each version")],
      flows: [miss, ...warm], metrics: metrics(12, 15, 900, 96),
    },
    {
      id: 'spike', chapter: t("Kết quả", "Outcome"),
      title: t("Lượt truy cập tăng gấp 20", "Traffic surges twentyfold"),
      body: [t("Nhiều người tải cùng một tệp đã có ở biên. Trong đợt tăng tải này, gốc nhận khoảng 1.100 lượt mỗi giây. Tệp ít được xem vẫn có thể gây trượt.", "Many visitors request the same cached file. In this surge the origin sees about 1,100 requests per second. Less popular files can still miss.")],
      changes: [t("~ Tỷ lệ trúng đạt 97%", "~ Hit rate reaches 97%")],
      flows: [...warm.map(flow => ({ ...flow, rate: 3 })), miss], metrics: metrics(14, 18, 1100, 97),
    },
    {
      id: 'private', chapter: t("An toàn", "Privacy"),
      title: t("Giỏ hàng thuộc về từng người", "Each cart belongs to one person"),
      body: [t("Nếu dùng chung bản sao giỏ hàng trong năm phút, Alice có thể thấy giỏ của Bob. Ở đây gốc gửi Cache-Control: private và biên chuyển từng yêu cầu giỏ đến gốc.", "Sharing a cached cart for five minutes could show Bob’s cart to Alice. Here the origin sends Cache-Control: private and the edge forwards each cart request to it.")],
      changes: [t("~ Chỉ ảnh công khai được dùng chung", "~ Only public images are shared")],
      flows: [...warm, cart], metrics: metrics(12, 15, 1400, 88),
    },
    {
      id: 'shield', chapter: t("Kỹ thuật", "Technique"),
      title: t("Gộp lượt lấy cùng một tệp", "Combine fetches for one file"),
      body: [t("Hai biên cùng thiếu một tệp. Lớp đệm trung gian gần gốc gộp hai yêu cầu trùng khóa đang chờ, lấy một bản rồi trả cho cả hai.", "Both edges miss the same file. A shield near the origin combines pending requests for the same key, fetches one copy and answers both edges.")],
      changes: [t("+ Thêm lớp đệm trước gốc", "+ Add a cache in front of the origin")],
      removed: ['origin'], added: ['shield', 'protected'], flows: shield, metrics: metrics(12, 15, 120, 98),
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Chọn đường theo nội dung", "Route by content"),
      body: [t("Trở lại cấu hình hai biên không có lớp trung gian. Ảnh có phiên bản được dùng lại gần người xem. Giỏ hàng luôn được xử lý riêng tại gốc trong ví dụ này.", "Return to two edges without a shield. Versioned images are reused nearby. In this example the origin handles each cart separately.")],
      changes: [t("− Bỏ lớp trung gian để so sánh", "− Remove the shield for comparison")],
      removed: ['shield', 'protected'], added: ['origin'], flows: [...warm, cart], metrics: metrics(12, 15, 900, 96),
    },
  ],
};

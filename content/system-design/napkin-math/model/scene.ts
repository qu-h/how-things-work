import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const request: SceneFlow = { route: ['user', 'single'], kind: 'read', caption: t('Xem bảng tin', 'View feed') };
const pool = { ...request, route: ['user', 'pool'] };
const upload: SceneFlow = { route: ['pool', 'photos'], kind: 'write', caption: t('Lưu ảnh gốc', 'Save original') };
const download: SceneFlow = { route: ['cdn', 'user'], kind: 'read', caption: t('Gửi ảnh nhỏ', 'Serve thumbnail') };
const lookup: SceneFlow = { route: ['pool', 'cache'], kind: 'read', bounce: true, caption: t('Đọc hồ sơ', 'Fetch profile') };

export const scene: SceneLesson = {
  id: 'napkin-math',
  entities: [
    { id: 'user', kind: 'client', label: t("Người dùng", "Users"), x: 90, y: 160 },
    { id: 'single', kind: 'server', label: t("Một máy", "One server"), x: 340, y: 160 },
    { id: 'pool', kind: 'server', label: t("Cụm 10 máy", "10 servers"), x: 340, y: 160 },
    { id: 'photos', kind: 'database', label: t("Kho ảnh", "Photo store"), x: 610, y: 200 },
    { id: 'cdn', kind: 'cache', label: t("Mạng CDN", "CDN"), x: 340, y: 45 },
    { id: 'cache', kind: 'cache', label: t("Bộ nhớ đệm", "Cache"), x: 610, y: 75 },
  ],
  links: [["user","single"], ["user","pool"], ["pool","photos"], ["cdn","user"], ["pool","cache"]],
  legend: { read: t('Truy cập', 'Access'), overload: t('Quá tải', 'Overload'), write: t('Lưu', 'Store') },
  metrics: [
    { id: 'dau', label: t("Người dùng mỗi ngày", "Daily users"), direction: 'neutral' },
    { id: 'avg', label: t("Trung bình", "Average"), max: 7000, unit: ' /s', direction: 'neutral' },
    { id: 'peak', label: t("Cao điểm", "Peak"), max: 7000, unit: ' /s', direction: 'neutral' },
    { id: 'servers', label: t("Số máy dự kiến", "Planned servers"), max: 10, unit: '', direction: 'neutral' },
    { id: 'storage', label: t("Ảnh gốc mỗi năm", "Annual originals"), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'idea', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Một máy có đủ không?", "Will one server do?"),
      body: [t("Ứng dụng chia sẻ ảnh có 10 triệu người dùng mỗi ngày. Chưa biết số thao tác mỗi người nên chưa thể chọn số máy.", "A photo app has 10 million daily users. Without actions per user we cannot size the fleet yet.")],
      changes: [t("~ Chưa biết tải", "~ Load unknown")],
      metrics: { dau: t("10 triệu", "10 million"), avg: null, peak: null, servers: null, storage: null },
      visible: ['user', 'single'], flows: [],
    },
    {
      id: 'average', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Từ ngày sang giây", "From days to seconds"),
      body: [t("Mỗi người gửi 20 yêu cầu ứng dụng mỗi ngày. Chia 200 triệu cho 86.400 được khoảng 2.315 lượt mỗi giây, làm tròn thành 2.300.", "Each user makes 20 app requests daily. Dividing 200 million by 86,400 yields about 2,315 per second, rounded to 2,300.")],
      changes: [t("~ 200 triệu lượt mỗi ngày", "~ 200 million per day")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: null, servers: null, storage: null },
      flows: [request],
    },
    {
      id: 'peak', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Giờ cao điểm", "Peak hour"),
      body: [t("Giả sử tải đỉnh gấp ba trung bình. Làm tròn lên khoảng 7.000 lượt mỗi giây, vượt xa khả năng một máy trong ví dụ.", "Assume a peak three times the mean. Round up to about 7,000 per second, well beyond one example server.")],
      changes: [t("~ Gấp ba trung bình", "~ Triple the mean")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: null, storage: null },
      flows: [{ ...request, kind: 'overload', rate: 3 }],
    },
    {
      id: 'fleet', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Chừa chỗ khi hỏng máy", "Allow for failure"),
      body: [t("Giả sử thử tải đạt 1.000 lượt mỗi giây mỗi máy. Bảy máy vừa đủ tải đỉnh. Chia đều cho mười máy thì mỗi máy chỉ bận khoảng 70%.", "Assume a load test yields 1,000 per second per server. Seven barely cover peak. With ten evenly loaded servers each runs at about 70%.")],
      changes: [t("~ Thêm dự phòng", "~ Add headroom")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: null },
      visible: ['user', 'pool'], flows: [pool],
    },
    {
      id: 'storage', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Một năm ảnh gốc", "A year of originals"),
      body: [t("Một triệu ảnh mỗi ngày, mỗi ảnh 2 MB, tạo 2 TB mỗi ngày. Sau 365 ngày có 730 TB ảnh gốc. Ba bản chiếm 2,19 PB.", "A million 2 MB uploads add 2 TB daily. After 365 days originals occupy 730 TB. Three copies require 2.19 PB.")],
      changes: [t("~ Thêm kho ảnh", "~ Add storage")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: t("730 TB", "730 TB") },
      added: ['photos'], flows: [pool, upload],
    },
    {
      id: 'traffic', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Ảnh nhỏ, lưu lượng lớn", "Small images, big traffic"),
      body: [t("Mỗi người xem 100 ảnh nhỏ cỡ 200 KB mỗi ngày. Tổng 200 TB mỗi ngày tương đương khoảng 16 Gbit/s nếu tính nhanh với 100.000 giây. Mạng phân phối nội dung (CDN) phục vụ ảnh.", "Each user views 100 thumbnails of 200 KB daily. That is 200 TB per day, roughly 16 Gbit/s using a rough 100,000 seconds. A content delivery network (CDN) serves images.")],
      changes: [t("~ Tách luồng ảnh", "~ Offload images")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: t("730 TB", "730 TB") },
      added: ['cdn'], flows: [pool, download],
    },
    {
      id: 'memory', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Giữ gì trong bộ nhớ?", "What fits in memory?"),
      body: [t("Mười triệu hồ sơ cỡ 2 KB chiếm 20 GB. Thêm 1 KB mô tả cho mỗi ảnh mới trong ngày cần 1 GB nữa. Bộ nhớ đệm cần ít nhất 21 GB dữ liệu.", "Ten million 2 KB profiles take 20 GB. Add 1 KB per new photo for today’s metadata and that adds 1 GB. The cache holds at least 21 GB of data.")],
      changes: [t("~ Giữ dữ liệu hay đọc", "~ Keep frequent reads")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: t("730 TB", "730 TB") },
      added: ['cache'], flows: [pool, lookup],
    },
    {
      id: 'units', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("So sánh bậc độ lớn", "Compare orders of magnitude"),
      body: [t("Ví dụ đọc bộ nhớ mất 100 ns, đọc ổ SSD mất 100 µs. Một vòng mạng nội bộ mất 0,5 ms, qua đại dương mất 75–150 ms.", "Illustrative reads take 100 ns in memory and 100 µs on SSD. A local network round trip takes 0.5 ms versus 75–150 ms overseas.")],
      changes: [t("~ Đối chiếu đơn vị", "~ Check units")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: t("730 TB", "730 TB") },
      highlighted: ['cache', 'photos'], flows: [lookup, upload],
    },
    {
      id: 'recap', chapter: t("Ước lượng nhanh", "Napkin Math"),
      title: t("Tách các nhu cầu", "Separate resource needs"),
      body: [t("Mười máy phục vụ yêu cầu ứng dụng. Kho ảnh tăng theo ngày, còn đường truyền phụ thuộc số lượt xem. Hãy kiểm chứng từng giả định bằng số đo riêng.", "Ten servers handle application requests. Storage grows by day while bandwidth depends on views. Validate each assumption with its own measurement.")],
      changes: [t("~ Tổng hợp nhu cầu", "~ Combine estimates")],
      metrics: { dau: t("10 triệu", "10 million"), avg: 2300, peak: 7000, servers: 10, storage: t("730 TB", "730 TB") },
      flows: [pool, upload, download, lookup],
    },
  ],
};

import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const basic = ['user', 'lb', 'api', 'db'];
const submit = { route: ['user', 'lb', 'api'], kind: 'write', caption: t('Gửi URL dài', 'Submit long URL') };
const write = { route: ['api', 'db'], kind: 'write', caption: t('Lưu mã và URL', 'Store code and URL') };
const read = { route: ['user', 'lb', 'api'], kind: 'read', caption: t('Mở liên kết', 'Open link') };
const miss = { route: ['api', 'db'], kind: 'read', caption: t('Tra kho gốc', 'Query store'), bounce: true };
const reserve = { route: ['api', 'ids'], kind: 'write', caption: t('Xin dải số', 'Reserve IDs'), bounce: true };
const lookup = { route: ['api', 'cache'], kind: 'read', caption: t('Tra bản sao', 'Check cache'), bounce: true };
const reply = { route: ['api', 'lb', 'user'], kind: 'reply', caption: t('302 và địa chỉ đích', '302 and Location') };
const count = { route: ['api', 'queue', 'stats'], kind: 'event', caption: t('Gom lượt mở', 'Batch clicks') };
const size = t('6 tỷ · 3 TB', '6 billion · 3 TB');
const blank = { redirectMs: null, dbQps: null, codeKind: null, linksKept: null };
const simple = { redirectMs: 25, dbQps: 4000, codeKind: t('Chưa chọn', 'Undecided'), linksKept: size };
const unique = { ...simple, codeKind: t('Hoán vị ID', 'Permuted IDs') };
const fast = { ...unique, redirectMs: 5, dbQps: 400 };
const scaled = { ...fast, linksKept: t('3 TB · 3 bản', '3 TB · 3 copies') };

export const scene: SceneLesson = {
  id: 'design-url-shortener',
  entities: [
    { id: 'user', kind: 'client', label: t('Trình duyệt', 'Browser'), x: 80, y: 160 },
    { id: 'lb', kind: 'server', label: t('Cân bằng tải', 'Balancer'), x: 250, y: 160 },
    { id: 'api', kind: 'server', label: t('Dịch vụ API', 'API service'), x: 425, y: 160 },
    { id: 'db', kind: 'database', label: t('Kho URL', 'URL store'), x: 630, y: 160 },
    { id: 'ids', kind: 'server', label: t('Cấp số', 'ID allocator'), x: 250, y: 55 },
    { id: 'cache', kind: 'cache', label: t('Bộ nhớ đệm', 'Cache'), x: 630, y: 55 },
    { id: 'queue', kind: 'queue', label: t('Sự kiện', 'Events'), x: 425, y: 265 },
    { id: 'stats', kind: 'generic', label: t('Thống kê', 'Analytics'), x: 630, y: 265 },
    { id: 'check', kind: 'generic', label: t('Kiểm tra URL', 'URL checks'), x: 250, y: 265 },
  ],
  links: [['user', 'lb'], ['lb', 'api'], ['api', 'db'], ['api', 'ids'], ['api', 'cache'],
    ['api', 'queue'], ['queue', 'stats'], ['api', 'check']],
  legend: { read: t('Đọc', 'Read'), write: t('Tạo', 'Create'), reply: t('Phản hồi', 'Response'), event: t('Sự kiện', 'Event') },
  metrics: [
    { id: 'redirectMs', label: t('Chuyển hướng', 'Redirect'), unit: ' ms', direction: 'lower', max: 25 },
    { id: 'dbQps', label: t('Lượt đọc kho/giây', 'Store reads/s'), direction: 'lower', max: 4000 },
    { id: 'codeKind', label: t('Cách cấp mã', 'Code strategy'), direction: 'neutral' },
    { id: 'linksKept', label: t('Dữ liệu lưu', 'Retention'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'brief', chapter: t("Yêu cầu", "Requirements"),
      title: t("Tạo một lần, mở nhiều lần", "Create once, open often"),
      body: [t("Người tạo gửi URL dài để lấy liên kết ngắn. Mỗi lần mở cần chuyển hướng nhanh và ổn định vì mọi liên kết đã chia sẻ đều phụ thuộc vào dịch vụ.", "A creator submits a long URL for a short link. Every shared link relies on the service, so fast, reliable redirects take priority.")],
      changes: [t("+ Hai thao tác", "+ Two operations")],
      metrics: blank, visible: ['user', 'lb', 'api'], flows: [submit, read],
    },
    {
      id: 'volume', chapter: t("Yêu cầu", "Requirements"),
      title: t("Ước tính tải và dung lượng", "Estimate traffic and storage"),
      body: [t("100 triệu liên kết mới mỗi tháng tương ứng khoảng 40 lượt ghi mỗi giây. Với 100 lượt mở mỗi liên kết, dự kiến trung bình 4.000 lượt mở mỗi giây, cao điểm 12.000.", "At 100 million links a month, expect roughly 40 writes per second. With 100 opens per link, plan for about 4,000 redirects per second and a peak of 12,000.")],
      changes: [t("+ Dự trù 5 năm", "+ Budget for five years")],
      metrics: { ...blank, linksKept: size }, visible: basic, flows: [submit, write],
    },
    {
      id: 'baseline', chapter: t("Yêu cầu", "Requirements"),
      title: t("Tra trực tiếp bằng mã", "Look up a code directly"),
      body: [t("Bộ cân bằng tải chia yêu cầu cho các máy chủ không giữ phiên. POST /links lưu mã khóa chính, URL dài, ngày tạo và hạn dùng. GET /x7Kp2Qa tra mã để trả địa chỉ đích.", "A balancer distributes requests across stateless servers. POST /links stores a primary key code, long URL, creation time and expiry. GET /x7Kp2Qa looks up the destination.")],
      changes: [t("+ Mỗi lượt mở đọc kho một lần", "+ One lookup per open")],
      metrics: simple, flows: [submit, write, read, miss],
    },
    {
      id: 'collision', chapter: t("Cấp mã", "Codes"),
      title: t("Hai URL trùng mã", "Two URLs share a code"),
      body: [t("Cắt kết quả băm còn bảy ký tự có thể làm hai URL khác nhau trùng mã. Kho phải từ chối mã đã dùng để dịch vụ thử lại. Cùng URL cũng có thể cần hai hạn dùng riêng.", "Truncating a hash to seven characters can map different URLs to one code. The store must reject duplicates so the service can retry. Even identical URLs may need separate expiry dates.")],
      changes: [t("~ Cần phát hiện trùng", "~ Detect collisions")],
      metrics: { ...simple, codeKind: t('Băm cắt ngắn', 'Truncated hash') }, highlighted: ['db'], flows: [submit, write],
    },
    {
      id: 'counter', chapter: t("Cấp mã", "Codes"),
      title: t("Cấp các dải số riêng", "Allocate disjoint ranges"),
      body: [t("Mỗi máy chủ xin một triệu số riêng rồi cấp dần. Hệ cơ số 62 dùng chữ số, chữ thường và chữ hoa. Bảy vị trí biểu diễn được 62⁷ mã, khoảng 3,52 nghìn tỷ.", "Each server reserves a million IDs and allocates locally. Base 62 uses digits and both letter cases. Seven positions give 62⁷ codes, about 3.52 trillion.")],
      changes: [t("+ Bộ cấp số", "+ ID allocator")],
      metrics: { ...simple, codeKind: t('Số tuần tự', 'Counter') }, added: ['ids'], flows: [submit, reserve, write],
    },
    {
      id: 'permute', chapter: t("Cấp mã", "Codes"),
      title: t("Ẩn thứ tự cấp mã", "Hide allocation order"),
      body: [t("Mã tuần tự dễ đoán. Hoán vị một-một các số trước khi đổi cơ số giữ tính duy nhất và làm thứ tự khó nhận ra. Tài liệu riêng vẫn phải kiểm tra quyền truy cập.", "Sequential codes are predictable. A one-to-one permutation before encoding preserves uniqueness while obscuring order. Private documents still need access controls.")],
      changes: [t("~ Hoán vị trước khi mã hóa", "~ Permute before encoding")],
      metrics: unique, highlighted: ['api'], flows: [reserve, write],
    },
    {
      id: 'cache', chapter: t("Đường đọc", "Read path"),
      title: t("Giữ các đích phổ biến trong bộ nhớ", "Keep popular destinations in memory"),
      body: [t("Bộ nhớ đệm lưu đích theo mã. Khi trúng, API bỏ qua kho gốc. Khi trượt, API tra kho rồi nạp lại bản sao còn hiệu lực. Với 90% lượt trúng, kho chỉ nhận 400 lượt đọc mỗi giây.", "The cache stores destinations by code. Hits bypass the store. On a miss the API reads the store and caches a valid result. A 90% hit rate leaves 400 store reads per second.")],
      changes: [t("+ Minh họa nhánh trúng", "+ Show the hit path")],
      metrics: fast, added: ['cache'], flows: [read, lookup],
    },
    {
      id: 'redirect', chapter: t("Đường đọc", "Read path"),
      title: t("Trình duyệt có hỏi lại không?", "Will the browser ask again?"),
      body: [t("Trình duyệt có thể lưu chuyển hướng vĩnh viễn 301 và bỏ qua dịch vụ lần sau. Chọn 302 tạm thời kèm Cache-Control: no-store để dịch vụ kiểm tra hạn và ghi nhận lần mở tiếp theo.", "A browser can reuse a permanent 301 and bypass the service. Use a temporary 302 with Cache-Control: no-store so the service can check expiry and observe the next visit.")],
      changes: [t("+ Trả 302", "+ Return 302")],
      metrics: fast, flows: [read, lookup, reply],
    },
    {
      id: 'partition', chapter: t("Đường đọc", "Read path"),
      title: t("Chia kho theo mã", "Partition by code"),
      body: [t("Khi trượt bộ nhớ đệm, giá trị băm của mã chọn phân vùng trong kho khóa–giá trị. Mỗi phân vùng có ba bản ở các vùng sẵn sàng khác nhau. Ba bản của 3 TB cần khoảng 9 TB thô.", "On a cache miss, a hash of the code selects a key-value partition. Each partition has three copies across availability zones. Three copies of 3 TB require about 9 TB raw.")],
      changes: [t("~ Minh họa nhánh trượt", "~ Show the miss path")],
      metrics: scaled, highlighted: ['db'], flows: [read, lookup, miss, reply],
    },
    {
      id: 'clicks', chapter: t("Vận hành", "Operations"),
      title: t("Đếm sau khi chuyển hướng", "Aggregate clicks separately"),
      body: [t("Ghi bộ đếm ngay trên từng dòng tạo thêm 4.000 lượt ghi mỗi giây vào các mã phổ biến. API phát sự kiện để tiến trình nền cộng theo đợt, nên phản hồi không chờ tổng mới.", "Updating rows per click adds 4,000 writes per second concentrated on popular codes. The API emits events for a background worker to batch, so redirects need not wait for fresh totals.")],
      changes: [t("+ Gom sự kiện", "+ Batch events")],
      metrics: scaled, added: ['queue', 'stats'], flows: [read, lookup, reply, count],
    },
    {
      id: 'abuse', chapter: t("Vận hành", "Operations"),
      title: t("Bảo vệ tên miền chung", "Protect the shared domain"),
      body: [t("Liên kết lừa đảo có thể khiến cả tên miền bị chặn. Giới hạn lượt tạo theo tài khoản và IP, kiểm tra đích lúc tạo và định kỳ, rồi vô hiệu hóa bản sao khi thu hồi liên kết.", "Phishing links can get the whole domain blocked. Limit creation by account and IP, screen destinations initially and periodically, and invalidate cached entries on revocation.")],
      changes: [t("+ Kiểm tra đích", "+ Screen destinations")],
      metrics: scaled, added: ['check'], flows: [submit, { route: ['api', 'check'], kind: 'write', caption: t('Xét duyệt', 'Screen URL') }],
    },
    {
      id: 'review', chapter: t("Vận hành", "Operations"),
      title: t("Ghép các quyết định", "Connect the decisions"),
      body: [t("Đường tạo cần mã duy nhất và kiểm tra đích. Đường mở ưu tiên bản sao còn hạn rồi trả 302. Thống kê nhận sự kiện riêng nên không phải cập nhật kho URL mỗi lần mở.", "Creation needs unique IDs and destination checks. Reads favor valid cached entries and return 302. Analytics consumes separate events so each visit avoids a counter write in the URL store.")],
      changes: [t("~ Theo một lượt mở phổ biến", "~ Trace a popular link")],
      metrics: scaled, flows: [read, lookup, reply, count],
    },
  ],
};

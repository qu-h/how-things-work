import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const request: SceneFlow = { route: ['client', 'app'], kind: 'read', caption: t('Xem giá', 'View price') };
const query: SceneFlow = { route: ['app', 'db'], kind: 'read', caption: t('Tra dữ liệu gốc', 'Read origin'), bounce: true };
const lookup: SceneFlow = { route: ['app', 'cache'], kind: 'read', caption: t('Tra bản sao', 'Check copy'), bounce: true };
const read = [request, query];
const hit = [request, lookup];
const miss = [...hit, query, { route: ['app', 'cache'], kind: 'write', caption: t('Nạp lại', 'Refill') }];
const update = { route: ['app', 'db'], kind: 'write', caption: t('Đổi giá', 'Update price') };
const stale = [...hit, update];
const drop = [update, { route: ['app', 'cache'], kind: 'remove', caption: t('Xóa', 'Invalidate') }];
const rush = [request, lookup, { ...query, rate: 4 }];
const fresh = t('Mới', 'Fresh');

export const scene: SceneLesson = {
  id: 'caching',
  entities: [
    { id: 'client', kind: 'client', label: t('Người xem', 'Viewer'), x: 90, y: 160 },
    { id: 'app', kind: 'server', label: t('Máy chủ', 'Server'), x: 340, y: 160 },
    { id: 'cache', kind: 'cache', label: t('Cache', 'Cache'), x: 610, y: 65 },
    { id: 'db', kind: 'database', label: t('CSDL', 'Database'), x: 610, y: 255 },
  ],
  links: [['client', 'app'], ['app', 'cache'], ['app', 'db']],
  legend: { read: t('Đọc', 'Read'), write: t('Ghi', 'Write'), remove: t('Xóa', 'Invalidate') },
  metrics: [
    { id: 'p95', label: t('Độ trễ p95', 'p95 latency'), unit: ' ms', max: 1500, direction: 'lower' },
    { id: 'hitRate', label: t('Tỷ lệ trúng', 'Hit rate'), unit: '%', max: 100, direction: 'higher' },
    { id: 'dbLoad', label: t('Tải CSDL', 'Database load'), unit: '%', max: 100, direction: 'lower' },
    { id: 'fresh', label: t('Độ mới', 'Freshness'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'direct', chapter: t('Vấn đề', 'Problem'),
      title: t('Mỗi lượt xem đều đọc kho dữ liệu', 'Every view reads the database'),
      body: [t('Máy chủ hỏi cơ sở dữ liệu (CSDL) về giá cho từng lượt xem. Khi nhiều người cùng mở trang, truy vấn xếp hàng.',
        'The server queries the database for each price display. Concurrent views queue behind earlier queries.')],
      callout: { kind: 'warn', text: t('p95 là mốc mà 95% yêu cầu hoàn tất trong thời gian đó hoặc nhanh hơn.', 'At p95, 95% of requests finish within that time or faster.') },
      changes: [t('~ Tải CSDL cao', '~ High database load')],
      metrics: { p95: 450, hitRate: 0, dbLoad: 92, fresh: fresh },
      visible: ['client', 'app', 'db'], highlighted: ['db'], flows: read,
    },
    {
      id: 'repeat', chapter: t('Nhận xét', 'Insight'),
      title: t('Một giá được hỏi nhiều lần', 'One popular price'),
      body: [t('Mười người xem cùng một sản phẩm. Cả mười truy vấn trả về cùng một giá nếu chưa có cập nhật.',
        'Ten readers open the same item. All ten queries return the same price if nothing changes.')],
      callout: { kind: 'insight', text: t('Hãy tìm phần công việc có thể dùng lại.', 'Look for work that can be reused.') },
      changes: [t('~ Lặp truy vấn', '~ Repeated query')],
      metrics: { p95: 450, hitRate: 0, dbLoad: 92, fresh: fresh },
      highlighted: ['db'], flows: read,
    },
    {
      id: 'aside', chapter: t('Giải pháp', 'Solution'),
      title: t('Thêm bộ nhớ đệm', 'Add a cache'),
      body: [t('Với <b>cache-aside</b>, ứng dụng tra cache trước. Nếu thiếu (miss), ứng dụng đọc CSDL rồi lưu bản sao để dùng lần sau.',
        'With <b>cache-aside</b>, the app checks the cache first. On a miss it reads the database and stores a copy for later.')],
      callout: { kind: 'tip', text: t('Khi tìm thấy bản sao (hit), bỏ qua lượt đọc CSDL.', 'A hit skips the database read.') },
      changes: [t('+ Cache', '+ Cache')],
      metrics: { p95: 40, hitRate: 80, dbLoad: 25, fresh: fresh },
      added: ['cache'], highlighted: ['cache'], flows: miss,
    },
    {
      id: 'hits', chapter: t('Kỹ thuật', 'Technique'),
      title: t('Đếm lượt trúng', 'Count hits'),
      body: [t('Trong 100 lượt tra với tỷ lệ trúng 95%, chỉ 5 lượt cần đọc CSDL nếu mỗi lần trượt gây một truy vấn.',
        'At a 95% hit rate, 5 of 100 lookups reach the database if each miss triggers one query.')],
      callout: { kind: 'tip', text: t('Từ 80% lên 95%, số lượt trượt giảm từ 20 xuống 5.', 'Moving from 80% to 95% cuts misses from 20 to 5.') },
      changes: [t('− 15 lượt trượt mỗi 100 lượt', '− 15 misses per 100')],
      metrics: { p95: 25, hitRate: 95, dbLoad: 8, fresh: fresh },
      highlighted: ['cache'], flows: hit,
    },
    {
      id: 'stale', chapter: t('Vấn đề', 'Problem'),
      title: t('Giá cũ vẫn hiện', 'The old price survives'),
      body: [t('Cửa hàng đổi giá trong CSDL. Cache vẫn trả giá cũ rất nhanh vì khóa sản phẩm chưa đổi.',
        'The shop updates the database. The unchanged product key still retrieves the old price quickly.')],
      callout: { kind: 'warn', text: t('Độ trễ thấp không đảm bảo dữ liệu mới.', 'Low latency cannot guarantee freshness.') },
      changes: [t('~ Giá gốc đã đổi', '~ Origin price changed')],
      metrics: { p95: 25, hitRate: 95, dbLoad: 8, fresh: t('Cũ', 'Stale') },
      highlighted: ['cache'], flows: stale,
    },
    {
      id: 'expire', chapter: t('Giải pháp', 'Solution'),
      title: t('Xóa khi ghi và đặt hạn', 'Invalidate and expire'),
      body: [t('Sau khi ghi thành công, ứng dụng xóa bản sao. Thời hạn sống (TTL) giới hạn thời gian giữ mục nếu bỏ lỡ thông báo xóa.',
        'After committing a write the app invalidates the copy. A time to live (TTL) limits retention if invalidation is missed.')],
      callout: { kind: 'tip', text: t('Đọc và ghi đồng thời vẫn có thể gây sai lệch.', 'Concurrent reads and writes can still race.') },
      changes: [t('− Bản sao cũ', '− Stale copy')],
      metrics: { p95: 26, hitRate: 94, dbLoad: 9, fresh: fresh },
      highlighted: ['cache'], flows: drop,
    },
    {
      id: 'evict', chapter: t('Đánh đổi', 'Tradeoff'),
      title: t('Bộ nhớ có hạn', 'Memory is finite'),
      body: [t('Khi đầy, cache có thể loại mục lâu nhất chưa được dùng theo chính sách LRU. Mục đó có thể vẫn còn hạn.',
        'When full, a cache can evict the least recently used item under LRU. It may still be fresh.')],
      callout: { kind: 'insight', text: t('Loại vì thiếu chỗ khác với hết hạn.', 'Capacity eviction differs from expiry.') },
      changes: [t('− Mục ít dùng gần đây', '− Least recently used entry')],
      metrics: { p95: 30, hitRate: 92, dbLoad: 12, fresh: fresh },
      highlighted: ['cache'], flows: miss,
    },
    {
      id: 'rush', chapter: t('Vấn đề', 'Problem'),
      title: t('Nhiều lượt trượt cùng lúc', 'A burst of misses'),
      body: [t('Một khóa phổ biến hết hạn. Trước khi bản sao mới xuất hiện, nhiều yêu cầu cùng đọc CSDL. Đây là <em>cache stampede</em>.',
        'A popular key expires. Before a replacement arrives, many requests read the database together. This is a <em>cache stampede</em>.')],
      callout: { kind: 'warn', text: t('Tải chạm 100% trong kịch bản này.', 'Load reaches 100% in this scenario.') },
      changes: [t('+ Truy vấn đồng thời', '+ Concurrent queries')],
      metrics: { p95: 1400, hitRate: 40, dbLoad: 100, fresh: fresh },
      highlighted: ['db'], flows: rush,
    },
    {
      id: 'merge', chapter: t('Giải pháp', 'Solution'),
      title: t('Gộp yêu cầu', 'Coalesce requests'),
      body: [t('Chỉ yêu cầu đầu tiên nạp lại khóa. Các yêu cầu khác cho cùng khóa chờ kết quả chung.',
        'Only the first request reloads the key. Other requests for that key wait for the shared result.')],
      callout: { kind: 'tip', text: t('Đặt giới hạn chờ nếu lượt nạp thất bại.', 'Bound the wait in case the load fails.') },
      changes: [t('− Lượt nạp trùng', '− Duplicate fills')],
      metrics: { p95: 30, hitRate: 97, dbLoad: 9, fresh: fresh },
      highlighted: ['cache'], flows: miss,
    },
    {
      id: 'absent', chapter: t('Vấn đề', 'Problem'),
      title: t('Không có sản phẩm', 'Missing product'),
      body: [t('Mã sản phẩm không tồn tại. Nếu chỉ lưu kết quả thành công, mỗi lần tra mã này đều xuống CSDL.',
        'The product code does not exist. If only successes are cached, each lookup reaches the database.')],
      callout: { kind: 'warn', text: t('Phân biệt kết quả không tìm thấy với lỗi kết nối.', 'Distinguish absence from a connection failure.') },
      changes: [t('+ Lượt tra vô ích', '+ Repeated missing lookups')],
      metrics: { p95: 520, hitRate: 50, dbLoad: 85, fresh: fresh },
      highlighted: ['db'], flows: read,
    },
    {
      id: 'negative', chapter: t('Giải pháp', 'Solution'),
      title: t('Lưu cả kết quả trống', 'Cache absence too'),
      body: [t('Lưu kết quả không tìm thấy trong thời gian ngắn để giảm truy vấn lặp. Mục này có thể che sản phẩm vừa tạo.',
        'Briefly cache a not-found result to reduce repeated queries. This can hide a newly created product.')],
      callout: { kind: 'tip', text: t('Xóa kết quả trống khi tạo sản phẩm.', 'Invalidate the negative entry on creation.') },
      changes: [t('+ Mục báo không có', '+ Negative entry')],
      metrics: { p95: 28, hitRate: 95, dbLoad: 9, fresh: fresh },
      highlighted: ['cache'], flows: hit,
    },
    {
      id: 'layers', chapter: t('Nhận xét', 'Insight'),
      title: t('Nhiều tầng bản sao', 'Layers of copies'),
      body: [t('Trình duyệt, mạng phân phối nội dung và ứng dụng đều có thể lưu bản sao. Xóa ở một tầng chưa chắc làm mới tầng khác.',
        'Browsers, delivery networks and applications can each cache copies. Invalidating one layer may leave another unchanged.')],
      callout: { kind: 'insight', text: t('Sơ đồ chỉ vẽ cache của ứng dụng.', 'Only the application cache is drawn.') },
      changes: [t('~ Xét phạm vi từng tầng', '~ Check each layer')],
      metrics: { p95: 25, hitRate: 95, dbLoad: 8, fresh: fresh },
      highlighted: ['cache'], flows: hit,
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'),
      title: t('Chọn dữ liệu để lưu', 'Choose what to cache'),
      body: [t('Ưu tiên dữ liệu được đọc lại nhiều lần. Chọn khóa phân biệt đúng các phiên bản và đặt hạn theo mức chấp nhận dữ liệu cũ.',
        'Favor repeated reads. Choose keys that distinguish variants and set expiry according to how much staleness is acceptable.')],
      callout: { kind: 'next', text: t('Theo dõi cả tỷ lệ trúng, tải và độ mới.', 'Track hit rate, load and freshness together.') },
      changes: [t('~ Kiểm tra độ mới', '~ Check freshness')],
      metrics: { p95: 25, hitRate: 95, dbLoad: 8, fresh: fresh },
      highlighted: ['cache'], flows: hit,
    },
  ],
};

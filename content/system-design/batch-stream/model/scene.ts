import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const problem = t('Vấn đề', 'Problem');
const solution = t('Giải pháp', 'Solution');
const technique = t('Kỹ thuật', 'Technique');
const batch = ['app', 'files', 'job', 'warehouse', 'board'];
const stream = ['app', 'log', 'processor', 'live', 'board'];
const both = [...batch, 'log', 'processor', 'live'];
const collect = { route: ['app', 'files'], kind: 'write', caption: t('Lưu lượt xem', 'Archive views') };
const compute = { route: ['files', 'job', 'warehouse'], kind: 'scan', caption: t('Tính tổng ban đêm', 'Nightly totals'), rate: 0.6 };
const report = { route: ['board', 'warehouse'], kind: 'read', caption: t('Đọc báo cáo', 'Read report'), bounce: true };
const nightly = [collect, compute, report];
const publish = { route: ['app', 'log'], kind: 'event', caption: t('Gửi lượt xem', 'Publish view'), rate: 2.2 };
const count = { route: ['log', 'processor', 'live'], kind: 'event', caption: t('Cập nhật bộ đếm', 'Update counters'), rate: 2.2 };
const lookup = { route: ['board', 'live'], kind: 'read', caption: t('Đọc số mới', 'Read live totals'), bounce: true };
const running = [publish, count, lookup];
const parallel = [{ ...publish, rate: 4.4 },
  { ...count, caption: t('Phân vùng 1 và 2', 'Partitions 1 and 2') },
  { ...count, route: ['log', 'second', 'live'], caption: t('Phân vùng 3 và 4', 'Partitions 3 and 4') }, lookup];
const daily = { freshness: t('Tối đa 24 giờ', 'Up to 24 h'), prodLoad: 30,
  eventsDay: t('2 tỷ', '2 billion'), exact: t('Có', 'Yes') };
const fast = { ...daily, freshness: t('5 giây', '5 s') };
const careful = { ...fast, exact: t('Tùy cách xử lý', 'With care') };
const combined = { ...fast, exact: t('Có, sau đối soát', 'Yes, after reconciliation') };

export const scene: SceneLesson = {
  id: 'batch-stream',
  entities: [
    { id: 'app', kind: 'client', label: t('Ứng dụng', 'App'), x: 80, y: 160 },
    { id: 'db', kind: 'database', label: t('CSDL chính', 'Primary DB'), x: 350, y: 160 },
    { id: 'board', kind: 'client', label: t('Bảng tin', 'Dashboard'), x: 640, y: 160 },
    { id: 'files', kind: 'database', label: t('Tệp gốc', 'Raw files'), x: 155, y: 55 },
    { id: 'job', kind: 'server', label: t('Cụm xử lý', 'Batch cluster'), x: 355, y: 55 },
    { id: 'warehouse', kind: 'database', label: t('Kho phân tích', 'Warehouse'), x: 565, y: 55 },
    { id: 'map', kind: 'server', label: t('Máy 1–2', 'Workers 1–2'), x: 245, y: 160 },
    { id: 'reduce', kind: 'server', label: t('Máy 3–4', 'Workers 3–4'), x: 460, y: 160 },
    { id: 'log', kind: 'queue', label: t('Luồng', 'Event log'), x: 155, y: 265 },
    { id: 'processor', kind: 'server', label: t('Bộ xử lý 1', 'Processor 1'), x: 355, y: 265 },
    { id: 'second', kind: 'server', label: t('Bộ xử lý 2', 'Processor 2'), x: 355, y: 155 },
    { id: 'live', kind: 'database', label: t('Số tức thời', 'Live counts'), x: 565, y: 265 },
  ],
  links: [
    ['app', 'db'], ['board', 'db'], ['app', 'files'], ['files', 'job'], ['job', 'warehouse'],
    ['files', 'map'], ['map', 'reduce'], ['reduce', 'warehouse'], ['board', 'warehouse'],
    ['app', 'log'], ['log', 'processor'], ['processor', 'live'], ['log', 'second'],
    ['second', 'live'], ['board', 'live'],
  ],
  legend: { write: t('Ghi', 'Write'), read: t('Đọc', 'Read'), scan: t('Quét dữ liệu', 'Scan'),
    event: t('Sự kiện', 'Event'), shuffle: t('Gom theo khóa', 'Shuffle') },
  metrics: [
    { id: 'freshness', label: t('Tuổi kết quả', 'Result age'), direction: 'neutral' },
    { id: 'prodLoad', label: t('Tải CSDL chính', 'Production DB load'), unit: '%', max: 100, direction: 'lower' },
    { id: 'eventsDay', label: t('Sự kiện mỗi ngày', 'Events per day'), direction: 'neutral' },
    { id: 'exact', label: t('Đếm chính xác?', 'Exact count?'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'scan', chapter: problem, title: t('Đếm lại cả ngày mỗi phút', 'Rescanning the day every minute'),
      body: [t('Ứng dụng ghi từng lượt xem vào cơ sở dữ liệu (CSDL) chính. Bảng tin liên tục nhóm các dòng theo video, tranh tài nguyên với người đang xem.',
        'The app writes each view to its production database. The dashboard repeatedly groups rows by video, competing with viewers for resources.')],
      changes: [t('~ Tải lên tới 95%', '~ Load reaches 95%')],
      metrics: { ...daily, freshness: t('Trực tiếp', 'Live'), prodLoad: 95 },
      visible: ['app', 'db', 'board'], highlighted: ['db'], flows: [
        { route: ['app', 'db'], kind: 'write', caption: t('Ghi từng lượt', 'Write each view') },
        { route: ['board', 'db'], kind: 'scan', caption: t('Nhóm theo video', 'Group by video'), rate: 0.6, bounce: true },
      ],
    },
    {
      id: 'batch', chapter: solution, title: t('Gom tệp ban ngày, tính tổng ban đêm', 'Collect files by day, count at night'),
      body: [t('Bốn máy đọc tệp từ kho đối tượng mỗi đêm. Bảng tin chỉ hỏi kho phân tích. Khi sửa được lỗi tính toán, ta có thể chạy lại trên cùng bộ tệp.',
        'Four workers read files from object storage nightly. The dashboard queries the warehouse. A corrected job can rerun on the same files.')],
      changes: [t('~ Tải CSDL chính giảm từ 95% xuống 30%', '~ Production load falls from 95% to 30%')],
      visible: batch, highlighted: ['warehouse'], flows: nightly, metrics: daily,
    },
    {
      id: 'shuffle', chapter: technique, title: t('Tách việc đọc và cộng', 'Split reading from summing'),
      body: [t('Hai máy đầu gắn mỗi lượt với mã video (map). Mạng gom các cặp cùng mã về một nơi (shuffle). Hai máy cuối cộng theo từng mã (reduce).',
        'Two mappers emit video IDs paired with ones. The shuffle groups identical keys at one destination. Two reducers sum each group.')],
      changes: [t('+ Hai máy đọc và hai máy cộng', '+ Two mappers and two reducers')],
      visible: ['app', 'files', 'map', 'reduce', 'warehouse', 'board'], highlighted: ['map', 'reduce'], metrics: daily,
      flows: [collect, { route: ['files', 'map'], kind: 'scan', caption: t('Chia tệp', 'Split files') },
        { route: ['map', 'reduce'], kind: 'shuffle', caption: t('Theo mã video', 'By video ID') },
        { route: ['reduce', 'warehouse'], kind: 'write', caption: t('Ghi tổng', 'Store totals') }, report],
    },
    {
      id: 'skew', chapter: problem, title: t('Một video chiếm 40% số lượt', 'One video gets 40% of views'),
      body: [t('Trong ví dụ lớn hơn, 99 máy xong sau 5 phút. Một máy nhận 800 triệu lượt của cùng video và mất 3 giờ. Cả lô phải chờ máy này.',
        'In a larger run, 99 reducers finish in five minutes. One gets 800 million views for one key and takes three hours. The whole job waits for it.')],
      changes: [t('− Báo cáo chậm thêm 3 giờ', '− Report delayed by three hours')],
      visible: batch, highlighted: ['job'], metrics: { ...daily, freshness: t('Tối đa 27 giờ', 'Up to 27 h') },
      flows: [collect, { ...compute, rate: 0.25, caption: t('Chờ khóa 4f2', 'Waiting for key 4f2') }, report],
    },
    {
      id: 'combine', chapter: solution, title: t('Cộng tại chỗ rồi chia khóa nóng', 'Combine locally and split the hot key'),
      body: [t('Mỗi máy gửi tổng cục bộ thay vì gửi từng lượt. Nếu vẫn lệch, thêm hậu tố từ 0 đến 9 cho khóa 4f2, phân việc cho mười máy rồi cộng lại đủ mười phần.',
        'Each mapper sends a subtotal instead of individual views. If skew persists, salt 4f2 with suffixes 0 to 9, distribute across ten reducers and merge all ten totals.')],
      changes: [t('~ Thời gian chạy từ 3 giờ xuống khoảng 20 phút', '~ Runtime drops from three hours to about 20 minutes')],
      highlighted: ['job'], metrics: daily, flows: [collect, { ...compute, caption: t('Gộp tổng con', 'Merge subtotals') }, report],
    },
    {
      id: 'stale', chapter: problem, title: t('Bảng xu hướng của hôm qua', 'Yesterday’s trending list'),
      body: [t('Lô chạy nhanh hơn nhưng vẫn chỉ chạy mỗi đêm. Một đợt tăng lượt xem giả có thể kéo dài nhiều giờ trước khi xuất hiện trên báo cáo.',
        'The faster job still runs only nightly. A burst of fake views can last hours before the report reveals it.')],
      changes: [t('− Bỏ lỡ biến động trong ngày', '− Intraday spikes go unseen')],
      highlighted: ['board'], metrics: daily, flows: nightly,
    },
    {
      id: 'stream', chapter: solution, title: t('Cộng ngay khi nhận lượt xem', 'Count each view on arrival'),
      body: [t('Ứng dụng gửi sự kiện vào nhật ký liên tục. Bộ xử lý duy trì tổng và lưu định kỳ trạng thái cùng vị trí đọc để có thể phục hồi.',
        'The app publishes to a continuous log. The processor maintains totals and periodically checkpoints state and read position for recovery.')],
      changes: [t('+ Kho số đếm trễ khoảng 5 giây', '+ Live counts about five seconds behind')],
      visible: stream, highlighted: ['processor'], metrics: fast, flows: running,
    },
    {
      id: 'windows', chapter: technique, title: t('Một phút nào đang được đếm?', 'Which minute counts?'),
      body: [t('Cửa sổ cố định một phút xếp mỗi lượt vào đúng một khoảng. Cửa sổ trượt mười phút cập nhật mỗi phút dùng lại một lượt trong nhiều kết quả liên tiếp.',
        'One-minute tumbling windows put each view in one interval. A sliding ten-minute window updated every minute reuses a view in successive results.')],
      changes: [t('+ Đếm theo video và phút', '+ Count by video and minute')],
      highlighted: ['processor'], metrics: fast, flows: [publish, { ...count, caption: t('Tổng từng phút', 'Minute totals') }, lookup],
    },
    {
      id: 'late', chapter: problem, title: t('Xem lúc 12:04, gửi lúc 14:04', 'Watched at 12:04, sent at 14:04'),
      body: [t('Điện thoại mất mạng hai giờ rồi gửi một lượt hai lần. Dùng thời điểm xem để chọn cửa sổ và mã sự kiện để nhận ra bản trùng.',
        'A phone reconnects after two hours and uploads one view twice. Use event time to select the window and an event ID to detect duplicates.')],
      callout: { kind: 'warn', text: t('Mốc tiến độ thời gian giúp quyết định khi nào công bố. Cần quy tắc riêng cho dữ liệu đến sau mốc.',
        'A watermark guides publication. Data arriving behind it needs an explicit late-data policy.') },
      changes: [t('+ Kiểm tra mã trước khi cộng', '+ Check the ID before incrementing')],
      highlighted: ['log'], metrics: careful, flows: [{ ...publish, caption: t('Gửi lại lượt cũ', 'Resend old view') }, count, lookup],
    },
    {
      id: 'lag', chapter: problem, title: t('Bộ xử lý chạy hết công suất', 'The processor saturates'),
      body: [t('Lưu lượng tăng gấp ba trong một giờ. Nhật ký còn giữ 18 triệu sự kiện chưa đọc. Bảng tin và cảnh báo gian lận chậm bốn phút.',
        'Traffic triples for an hour. The log retains 18 million unread events. Both dashboard and fraud alerts trail by four minutes.')],
      changes: [t('− Tốc độ đọc thấp hơn tốc độ ghi', '− Reads fall behind writes')],
      highlighted: ['log'], metrics: { ...careful, freshness: t('4 phút', '4 min') },
      flows: [{ ...publish, rate: 4.4 }, { ...count, rate: 1.2 }, lookup],
    },
    {
      id: 'partitions', chapter: solution, title: t('Chia bốn phân vùng cho hai máy', 'Share four partitions across two workers'),
      body: [t('Mỗi máy đọc hai phân vùng. Cùng mã video đi cùng phân vùng để giữ thứ tự ghi. Khi xử lý hết phần tồn, độ trễ đọc còn 2 giây và kết quả trên bảng tin trễ 5 giây.',
        'Each worker reads two partitions. Routing one video to one partition preserves log order. After catch-up, read lag is two seconds and dashboard age is five seconds.')],
      changes: [t('+ Máy thứ hai nhận phân vùng 3 và 4', '+ Second worker takes partitions 3 and 4')],
      added: ['second'], metrics: careful, flows: parallel,
    },
    {
      id: 'unique', chapter: technique, title: t('Một người có thể xem nhiều lần', 'One viewer can watch repeatedly'),
      body: [t('Với 50 triệu mã dài 16 byte, riêng mã đã chiếm 800 MB mỗi video trong một cửa sổ. HyperLogLog ước lượng số mã khác nhau bằng bản tóm tắt khoảng 12 KB.',
        'For 50 million 16-byte IDs, the raw IDs alone occupy 800 MB per video per window. HyperLogLog estimates distinct IDs with a sketch of about 12 KB here.')],
      changes: [t('~ Chấp nhận sai số điển hình khoảng 1%', '~ Accept typical error around 1%')],
      highlighted: ['live'], metrics: { ...fast, exact: t('Sai số khoảng 1%', 'About 1% error') }, flows: parallel,
    },
    {
      id: 'both', chapter: solution, title: t('Xem nhanh rồi đối soát', 'Preview and reconcile'),
      body: [t('Kiến trúc Lambda chạy song song luồng ước lượng và lô tính chính xác từ tệp đầy đủ. Kiến trúc Kappa dùng lại một đường xử lý luồng bằng cách phát lại nhật ký còn lưu.',
        'Lambda runs a fast estimate alongside exact batch recomputation from complete files. Kappa instead replays retained events through a single stream pipeline.')],
      changes: [t('+ Lô đêm kiểm tra lại kết quả', '+ Nightly batch reconciles results')],
      visible: both, highlighted: ['warehouse', 'live'], metrics: combined, flows: [...nightly, ...running],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Chọn theo hạn cần kết quả', 'Choose by deadline'),
      body: [t('Bảng xu hướng cần số mới trong vài giây. Báo cáo cuối ngày có thể đợi dữ liệu đầy đủ. Theo dõi máy chậm nhất của lô và số sự kiện chưa đọc của luồng.',
        'Trending needs results in seconds. Daily reporting can wait for complete data. Monitor the slowest batch task and the stream backlog.')],
      changes: [t('~ Hai hạn công bố cho cùng dữ liệu', '~ Two deadlines for the same data')],
      highlighted: ['board'], metrics: combined, flows: [...nightly, ...running],
    },
  ],
};

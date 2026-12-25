import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const upload = { route: ['user', 'web'], kind: 'request', bounce: true, caption: t('Đã nhận video', 'Upload accepted') };
const enqueue = { route: ['web', 'queue'], kind: 'job', caption: t('Gửi mã video', 'Submit video ID') };
const deliver = { route: ['queue', 'pool'], kind: 'job', caption: t('Giao việc cho một máy', 'Assign to one worker') };
const ack = { route: ['pool', 'queue'], kind: 'ack', caption: t('Đã lưu kết quả', 'Result saved') };
const normal = [upload, enqueue, deliver];
const base = { respond: 80, backlog: 60, workers: 4, lost: 0 };
const problem = t('Vấn đề', 'Problem');
const fix = t('Giải pháp', 'Solution');
const scale = t('Điều chỉnh tải', 'Load management');
const events = { ...enqueue, caption: t('Tạo → đổi thư → xóa', 'Create → change email → delete') };

export const scene: SceneLesson = {
  id: 'queues',
  entities: [
    { id: 'user', kind: 'client', label: t('Người gửi', 'Uploader'), x: 85, y: 100 },
    { id: 'web', kind: 'server', label: t('Máy chủ', 'Server'), x: 265, y: 100 },
    { id: 'queue', kind: 'queue', label: t('Hàng đợi', 'Queue'), x: 445, y: 100 },
    { id: 'pool', kind: 'server', label: t('Nhóm xử lý', 'Workers'), x: 635, y: 100 },
    { id: 'dlq', kind: 'queue', label: t('Hàng lỗi', 'Dead letters'), x: 445, y: 250 },
    { id: 'part', kind: 'queue', label: t('4 phân vùng', '4 partitions'), x: 445, y: 250 },
  ],
  links: [['user', 'web'], ['web', 'queue'], ['queue', 'pool'], ['queue', 'dlq'], ['web', 'part'], ['part', 'pool']],
  legend: {
    request: t('Tải lên', 'Upload'), job: t('Thông điệp', 'Message'), ack: t('Xác nhận', 'Acknowledgement'),
    fail: t('Sự cố', 'Failure'), retry: t('Giao lại', 'Redelivery'), limit: t('Giảm tải', 'Backpressure'),
  },
  metrics: [
    { id: 'respond', label: t('Thời gian phản hồi', 'Response time'), direction: 'lower', unit: ' ms', max: 30000 },
    { id: 'backlog', label: t('Việc đang chờ', 'Backlog'), direction: 'lower', max: 50000 },
    { id: 'workers', label: t('Máy xử lý nền', 'Workers'), direction: 'neutral', max: 5 },
    { id: 'lost', label: t('Việc mất (tỷ lệ hoặc số việc)', 'Lost jobs (share or count)'), direction: 'lower' },
  ],
  steps: [
    {
      id: 'inline', chapter: problem, title: t('Phải chờ chuyển mã', 'Waiting for transcoding'),
      body: [t('Máy chủ tạo nhiều độ phân giải trước khi trả lời. Người gửi chờ 30 giây và một số yêu cầu hết hạn. Kịch bản đầu ghi tỷ lệ mất việc, các bước sau đếm số việc.',
        'The server creates several resolutions before replying. Uploaders wait 30 seconds and some requests time out. This first scenario reports a loss rate, subsequent ones count jobs.')],
      changes: [t('~ Máy chủ tự chuyển mã', '~ Server transcodes inline')],
      visible: ['user', 'web'], flows: [{ ...upload, rate: 0.4, caption: t('Chờ video hoàn tất', 'Wait for finished video') }],
      metrics: { respond: 30000, backlog: null, workers: 0, lost: t('25%', '25%') },
    },
    {
      id: 'enqueue', chapter: fix, title: t('Trả lời khi đã xếp việc', 'Reply after enqueueing'),
      body: [t('Máy chủ lưu video rồi gửi mã tham chiếu vào hàng đợi. Hai máy xử lý nền nhận việc sau đó. Sau 80 ms người gửi biết video đang được xử lý.',
        'The server stores the video and queues a reference. Two background workers take jobs later. After 80 ms the uploader knows processing is pending.')],
      changes: [t('+ Hàng đợi và hai máy xử lý', '+ Queue and two workers')],
      added: ['queue', 'pool'], flows: normal, metrics: { ...base, backlog: 2, workers: 2 },
    },
    {
      id: 'spike', chapter: scale, title: t('Lượt tải tăng gấp mười', 'Uploads surge tenfold'),
      body: [t('Hai máy không theo kịp. Máy chủ vẫn trả lời sau 85 ms nhưng 1.200 việc phải chờ. Người gửi sẽ nhận video muộn hơn.',
        'Two workers fall behind. The server still replies in 85 ms while 1,200 jobs wait. Finished videos will arrive later.')],
      changes: [t('+ Việc tồn đọng', '+ Waiting jobs accumulate')],
      highlighted: ['queue'], flows: [upload, { ...enqueue, rate: 4 }, deliver], metrics: { ...base, respond: 85, backlog: 1200, workers: 2 },
    },
    {
      id: 'scale', chapter: scale, title: t('Chia việc cho năm máy', 'Share jobs across five workers'),
      body: [t('Mỗi lượt giao chọn một máy sẵn sàng trong nhóm. Sau đợt cao điểm, năm máy xử lý nhanh hơn tốc độ việc đến nên số việc chờ giảm còn 300.',
        'Each delivery goes to one available worker in the pool. After the surge, five workers finish faster than jobs arrive and the backlog falls to 300.')],
      changes: [t('+ Ba máy xử lý', '+ Three workers')],
      highlighted: ['pool'], flows: [upload, enqueue, { ...deliver, rate: 2.5 }], metrics: { ...base, backlog: 300, workers: 5 },
    },
    {
      id: 'crash', chapter: problem, title: t('Xóa khi vừa giao', 'Deleting on delivery'),
      body: [t('Một máy nhận trước 12 việc rồi dừng đột ngột. Hàng đợi đã xóa các thông điệp khi giao nên không thể phát lại chúng.',
        'One worker takes a batch of 12 jobs and crashes. The queue already removed those messages on delivery and cannot send them again.')],
      changes: [t('− Mất một máy và 12 việc', '− One worker and 12 jobs lost')],
      flows: [upload, enqueue, { ...deliver, kind: 'fail', caption: t('Dừng giữa chừng', 'Crash mid-job') }], metrics: { ...base, backlog: 300, lost: 12 },
    },
    {
      id: 'ack', chapter: fix, title: t('Lưu xong mới xác nhận', 'Acknowledge after saving'),
      body: [t('Thử lại tình huống với cơ chế tạm ẩn. Sau 60 giây chưa có xác nhận, việc có thể được giao lại. Nếu kết quả đã lưu, dùng mã việc để tránh tạo thêm bản sao.',
        'Replay the failure with temporary invisibility. After 60 seconds without acknowledgement the job becomes eligible for redelivery. If the result already exists, use the job ID to prevent duplicate output.')],
      callout: { kind: 'warn', text: t('Một việc có thể chạy nhiều lần.', 'A job can run more than once.') },
      changes: [t('+ Xác nhận sau khi hoàn tất', '+ Acknowledge completion')],
      flows: [upload, enqueue, { ...deliver, kind: 'retry', caption: t('Hết hạn 60 giây', '60-second timeout') }, ack], metrics: { ...base, backlog: 320 },
    },
    {
      id: 'dlq', chapter: fix, title: t('Tách tệp hỏng', 'Isolate a corrupt file'),
      body: [t('Cùng một tệp làm ba lần xử lý thất bại. Chuyển thông điệp sang hàng lỗi để điều tra và cảnh báo khi hàng này tăng.',
        'The same file fails three attempts. Move its message to a dead-letter queue for investigation and alert when that queue grows.')],
      changes: [t('+ Hàng lỗi sau ba lần thất bại', '+ Dead letters after three failures')],
      added: ['dlq'], flows: [...normal, { route: ['queue', 'dlq'], kind: 'fail', caption: t('Cách ly việc lỗi', 'Quarantine failed job') }], metrics: base,
    },
    {
      id: 'order', chapter: problem, title: t('Xóa trước khi đổi địa chỉ thư', 'Deletion finishes before the email change'),
      body: [t('Chuyển sang sự kiện tài khoản. Một máy chậm khiến thao tác đổi địa chỉ thư hoàn tất sau khi tài khoản đã bị xóa. Thứ tự nhận và thứ tự hoàn tất có thể khác nhau.',
        'Switch to account events. A slow worker finishes an email change after the account has been deleted. Receipt order and completion order can differ.')],
      changes: [t('~ Xử lý song song cùng tài khoản', '~ Process one account in parallel')],
      visible: ['web', 'queue', 'pool'], flows: [events, { ...deliver, kind: 'fail', caption: t('Tạo → xóa → đổi thư', 'Create → delete → change email') }], metrics: base,
    },
    {
      id: 'partitions', chapter: fix, title: t('Giữ thứ tự theo tài khoản', 'Preserve order per account'),
      body: [t('Dùng mã tài khoản làm khóa để các sự kiện liên quan vào cùng phân vùng. Mỗi máy xử lý tuần tự một phân vùng. Các phân vùng khác vẫn chạy song song.',
        'Route related events to the same partition by account ID. One worker processes each partition sequentially. Other partitions still run in parallel.')],
      changes: [t('+ Bốn phân vùng theo khóa', '+ Four keyed partitions')],
      removed: ['queue'], added: ['part'], flows: [
        { ...events, route: ['web', 'part'] },
        { ...events, route: ['part', 'pool'], caption: t('Một tài khoản theo đúng thứ tự', 'One account in order') },
      ], metrics: base,
    },
    {
      id: 'pressure', chapter: scale, title: t('Khi việc đến nhanh hơn việc đi', 'When arrivals outpace completions'),
      body: [t('Trở lại hàng video. Việc lâu nhất đã chờ hơn 10 phút. Khi hàng đạt giới hạn 50.000 việc, máy chủ yêu cầu thử lại sau để bảo vệ các việc đã nhận.',
        'Back in the video queue the oldest job has waited over 10 minutes. At the 50,000-job cap the server asks uploaders to try later to protect accepted work.')],
      changes: [t('+ Giới hạn hàng và báo quá tải', '+ Cap the queue and signal overload')],
      visible: ['user', 'web', 'queue', 'pool'], highlighted: ['queue'], flows: [
        { route: ['queue', 'web', 'user'], kind: 'limit', caption: t('Thử lại sau', 'Try later') }, deliver,
      ], metrics: { ...base, respond: 120, backlog: 50000 },
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Hai lời xác nhận khác nhau', 'Two different confirmations'),
      body: [t('Khi tải đã giảm, lần theo thông báo tiếp nhận gửi về người dùng và xác nhận hoàn thành gửi về hàng đợi. Chỉ máy xử lý mới biết kết quả đã được lưu.',
        'After load subsides, trace acceptance back to the uploader and completion back to the queue. Only the worker knows when the output has been saved.')],
      changes: [t('~ Còn 60 việc chờ', '~ 60 jobs waiting')],
      flows: [...normal, ack], metrics: base,
    },
  ],
};

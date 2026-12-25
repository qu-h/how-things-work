import type { SceneFlow, SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const order: SceneFlow = { route: ['buyer', 'checkout'], kind: 'call', bounce: true, caption: t('Đặt hàng', 'Checkout') };
const services = ['mail', 'stock', 'stats', 'points'];
const direct = [order, ...services.map(id => ({
  route: ['checkout', id], kind: 'call', bounce: true, caption: t('Chờ phản hồi', 'Wait for reply'),
}))];
const publish = { route: ['orders', 'topic'], kind: 'event', caption: t('Phát OrderPlaced', 'Publish OrderPlaced') };
const subscribers = [...services, 'risk'];
const copies = subscribers.map(id => ({
  route: ['topic', id], kind: 'event', caption: t('Bản riêng', 'Independent copy'),
}));
const purchase = { ...order, route: ['buyer', 'orders'] };
const four = [purchase, publish, ...copies.slice(0, 4)];
const five = [purchase, publish, ...copies];
const sync = { checkout: 920, knows: t('4 dịch vụ', '4 services'), breaks: null, subs: null };
const asyncOrder = { checkout: 140, knows: t('1 trục sự kiện', '1 event bus'), breaks: t('Không', 'No'), subs: 4 };
const expanded = { ...asyncOrder, subs: 5 };
const coupling = t('Phụ thuộc', 'Dependencies');
const delivery = t('Phân phối', 'Delivery');
const safety = t('Khôi phục', 'Recovery');

export const scene: SceneLesson = {
  id: 'pubsub',
  entities: [
    { id: 'buyer', kind: 'client', label: t('Người mua', 'Buyer'), x: 80, y: 160 },
    { id: 'checkout', kind: 'server', label: t('Đơn hàng', 'Orders'), x: 250, y: 160 },
    { id: 'orders', kind: 'server', label: t('Đơn hàng', 'Orders'), x: 250, y: 160 },
    { id: 'topic', kind: 'queue', label: t('Chủ đề', 'Topic'), x: 425, y: 160 },
    { id: 'outbox', kind: 'database', label: t('Đơn + hộp đi', 'Order + outbox'), x: 250, y: 45 },
    { id: 'mail', kind: 'server', label: t('Gửi thư', 'Email'), x: 635, y: 34 },
    { id: 'stock', kind: 'server', label: t('Kho hàng', 'Stock'), x: 635, y: 97 },
    { id: 'stats', kind: 'server', label: t('Thống kê', 'Analytics'), x: 635, y: 160 },
    { id: 'points', kind: 'server', label: t('Tích điểm', 'Loyalty'), x: 635, y: 223 },
    { id: 'risk', kind: 'server', label: t('Rủi ro', 'Risk'), x: 635, y: 286 },
  ],
  links: [
    ['buyer', 'checkout'], ['buyer', 'orders'], ['orders', 'topic'], ['orders', 'outbox'], ['outbox', 'topic'],
    ...services.map(id => ['orders', id] as const),
    ...subscribers.map(id => ['topic', id] as const),
  ],
  legend: { call: t('Gọi', 'Call'), event: t('Sự kiện', 'Event'), replay: t('Đọc lại', 'Replay') },
  metrics: [
    { id: 'checkout', label: t('Thời gian đặt hàng', 'Checkout time'), unit: ' ms', max: 1000, direction: 'lower' },
    { id: 'knows', label: t('Đích gọi bên ngoài', 'External targets'), direction: 'neutral' },
    { id: 'breaks', label: t('Lỗi thư làm hỏng đơn?', 'Does email failure block checkout?'), direction: 'neutral' },
    { id: 'subs', label: t('Số đăng ký', 'Subscriptions'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'direct', chapter: coupling, title: t('Bốn lần chờ', 'Four waits'),
      body: [t('Dịch vụ đơn hàng lần lượt gọi gửi thư, giữ hàng, thống kê và tích điểm. Người mua phải đợi cả bốn phản hồi.',
        'Orders calls email, stock reservation, analytics and loyalty in sequence. The buyer waits for all four replies.')],
      changes: [t('~ Mất 920 ms để trả lời', '~ Reply after 920 ms')],
      visible: ['buyer', 'checkout', ...services], flows: direct, metrics: sync,
    },
    {
      id: 'failure', chapter: coupling, title: t('Hệ thống thư gặp sự cố', 'Email goes down'),
      body: [t('Theo quy tắc hiện tại, chỉ một cuộc gọi thất bại cũng khiến người mua nhận lỗi. Thư xác nhận có thể gửi sau, nhưng thiết kế này bắt khách chờ.',
        'Here any failed call rejects checkout. A receipt could arrive later, yet this design makes it mandatory.')],
      changes: [t('− Không thể đặt hàng', '− Checkout blocked')], highlighted: ['mail'],
      flows: [order, { route: ['checkout', 'mail'], kind: 'call', caption: t('Gọi thất bại', 'Failed call') }],
      metrics: { ...sync, breaks: t('Có', 'Yes') },
    },
    {
      id: 'publish', chapter: delivery, title: t('Phát một sự kiện', 'Publish one event'),
      body: [t('Sau khi lưu đơn, dịch vụ phát OrderPlaced lên một chủ đề. Trục sự kiện chuyển bản riêng cho từng đăng ký. Khách không phải chờ các bên xử lý.',
        'After saving the order, Orders publishes OrderPlaced to a topic. The bus routes a copy to each subscription. Checkout can return before consumers finish.')],
      removed: ['checkout'], added: ['orders', 'topic'], changes: [t('+ Bốn đăng ký độc lập', '+ Four independent subscriptions')], flows: four, metrics: asyncOrder,
    },
    {
      id: 'queue', chapter: delivery, title: t('Ai nhận việc gửi thư?', 'Who sends the receipt?'),
      body: [t('Mỗi đăng ký có thể dùng một hàng đợi riêng. Hai tiến trình gửi thư cùng lấy việc từ một hàng đợi nên chỉ một tiến trình nhận lượt giao này. Kho vẫn nhận bản riêng.',
        'Each subscription can feed a queue. Two email workers share one queue, so one takes this delivery. Stock still gets a separate copy.')],
      changes: [t('~ Chia việc trong từng nhóm', '~ Share work within a group')], highlighted: ['mail', 'stock'], flows: four, metrics: asyncOrder,
    },
    {
      id: 'risk', chapter: delivery, title: t('Thêm kiểm tra rủi ro', 'Add risk screening'),
      body: [t('Nhóm rủi ro đăng ký nhận cùng sự kiện để rà soát sau khi đặt hàng. Bên phát vẫn chỉ gửi đến một chủ đề.',
        'Risk subscribes to the same event for review after checkout. The publisher still targets a single topic.')],
      added: ['risk'], changes: [t('+ Đăng ký thứ năm', '+ Fifth subscription')], flows: five, metrics: expanded,
    },
    {
      id: 'backlog', chapter: delivery, title: t('Thư chờ trong hàng đợi', 'Receipts pile up'),
      body: [t('Dịch vụ thư lại ngừng chạy. Đăng ký bền vững giữ các bản chưa xác nhận trong thời hạn lưu. Khi hoạt động lại, dịch vụ xử lý phần tồn.',
        'Email stops again. Its durable subscription retains unacknowledged copies within the retention window. On recovery it drains the backlog.')],
      changes: [t('− Tạm dừng giao thư', '− Email delivery paused')], highlighted: ['mail'], flows: [purchase, publish, ...copies.slice(1)], metrics: expanded,
    },
    {
      id: 'duplicates', chapter: delivery, title: t('Một đơn, hai lần giao', 'One order, two deliveries'),
      body: [t('Điểm đã cộng nhưng xác nhận bị mất nên sự kiện đến lần nữa. Ghi mã sự kiện cùng lần cộng điểm trong một giao dịch để bỏ qua bản trùng.',
        'Points were credited but the acknowledgement was lost. Record the event ID atomically with the credit so a retry cannot double the balance change.')],
      callout: { kind: 'tip', text: t('Theo dõi mã đơn qua các dịch vụ vì sự kiện có thể đến muộn hoặc sai thứ tự.', 'Trace the order ID across services because events may arrive late or out of order.') },
      changes: [t('~ Giao lại cho bên tích điểm', '~ Redelivery to loyalty')], highlighted: ['points'], flows: [...five, { route: ['topic', 'points'], kind: 'event', caption: t('Thử lại', 'Retry'), rate: 2 }], metrics: expanded,
    },
    {
      id: 'outbox', chapter: safety, title: t('Đơn đã lưu nhưng chưa phát tin', 'Saved but never published'),
      body: [t('Nếu dịch vụ dừng ngay sau khi lưu đơn, thông báo có thể mất. Ghi đơn và sự kiện vào cùng giao dịch. Tiến trình chuyển tiếp đọc hộp đi rồi thử gửi đến khi thành công.',
        'A crash after saving the order can lose the notification. Commit both the order and an outbox record together. A relay reads the record and retries publication until accepted.')],
      added: ['outbox'], changes: [t('+ Ghi chung trong một giao dịch', '+ One atomic write')],
      flows: [purchase, { route: ['orders', 'outbox'], kind: 'call', caption: t('Ghi chung', 'Commit both') },
        { route: ['outbox', 'topic'], kind: 'event', caption: t('Chuyển tiếp', 'Relay') }, ...copies], metrics: { ...expanded, checkout: 145 },
    },
    {
      id: 'replay', chapter: safety, title: t('Tính lại doanh thu', 'Rebuild revenue totals'),
      body: [t('Nhóm thống kê sửa lỗi rồi lùi vị trí đọc trong nhật ký còn giữ đủ 30 ngày. Họ dựng lại báo cáo riêng mà không gửi lại thư cho khách.',
        'Analytics fixes a bug and rewinds its own cursor in a log retaining all 30 days. It rebuilds a separate report without resending receipts.')],
      removed: ['outbox'], highlighted: ['stats'], changes: [t('~ Chỉ thống kê đọc lại', '~ Only analytics rewinds')],
      flows: [...five, { route: ['topic', 'stats'], kind: 'replay', rate: 3.2, caption: t('30 ngày', '30 days') }], metrics: expanded,
    },
    {
      id: 'recap', chapter: safety, title: t('Đơn đã đặt, ai cần biết?', 'Who needs to know?'),
      body: [t('Một sự kiện phục vụ năm nhóm. Tách phản hồi cho khách khỏi công việc có thể trì hoãn, rồi chuẩn bị cho việc giao lại và khôi phục dữ liệu.',
        'One event serves five teams. Separate the buyer’s reply from deferrable work and plan for retries and recovery.')],
      changes: [t('~ Trở về luồng bình thường', '~ Resume normal delivery')], highlighted: ['topic'], flows: five, metrics: expanded,
    },
  ],
};

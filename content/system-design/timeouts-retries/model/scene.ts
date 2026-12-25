import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const checkout = { route: ['user', 'orders'], kind: 'order', caption: t('Đặt hàng', 'Place order'), bounce: true };
const pay = { route: ['orders', 'pay'], kind: 'call', caption: t('Yêu cầu thu tiền', 'Request charge') };
const direct = ['user', 'orders', 'pay'];
const guarded = [...direct, 'gate'];
const through = { ...pay, route: ['orders', 'gate', 'pay'], bounce: true };
const normal = [checkout, through];
const stats = (success: number, p99: number, load: string, busy: number) => ({
  success, p99, payLoad: t(load, load), threads: t(`${busy}/200 luồng bận`, `${busy}/200 busy`),
});

export const scene: SceneLesson = {
  id: 'timeouts-retries',
  entities: [
    { id: 'user', kind: 'client', label: t('Khách', 'Shopper'), x: 85, y: 160 },
    { id: 'orders', kind: 'server', label: t('Đơn hàng', 'Orders'), x: 265, y: 160 },
    { id: 'gate', kind: 'generic', label: t('Bộ ngắt', 'Breaker'), x: 450, y: 65 },
    { id: 'pay', kind: 'bank', label: t('Thanh toán', 'Payments'), x: 635, y: 160 },
    { id: 'stock', kind: 'server', label: t('Kho hàng', 'Inventory'), x: 450, y: 255 },
  ],
  links: [['user', 'orders'], ['orders', 'pay'], ['orders', 'gate'], ['gate', 'pay'], ['orders', 'stock']],
  legend: {
    order: t('Đơn hàng', 'Order'), call: t('Gọi', 'Call'), retry: t('Thử lại', 'Retry'),
    stop: t('Chặn', 'Reject'), probe: t('Thăm dò', 'Probe'),
  },
  metrics: [
    { id: 'success', label: t('Đặt hàng thành công', 'Checkout success'), unit: '%', max: 100, direction: 'higher' },
    { id: 'p99', label: t('Độ trễ p99', 'p99 latency'), unit: ' ms', max: 30000, direction: 'lower' },
    { id: 'payLoad', label: t('Tải thanh toán', 'Payment load'), direction: 'neutral' },
    { id: 'threads', label: t('Luồng xử lý', 'Worker threads'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'slow', chapter: t("Sự cố", "Failure"),
      title: t("Một dịch vụ chậm làm cả trang đứng lại", "One slow service stalls the site"),
      body: [t("Thanh toán mất 30 giây thay vì 50 ms. Mỗi đơn giữ một luồng trong lúc chờ. Khi cả 200 luồng đều bận, ngay cả trang xem đơn cũng phải đợi.", "Payments takes 30 seconds instead of 50 ms. Each pending order holds a thread. Once all 200 are busy, even viewing orders has to wait.")],
      changes: [t("~ Hết luồng trống", "~ No free threads")],
      metrics: stats(40, 30000, '1×', 200), visible: direct, highlighted: ['orders'], flows: [checkout, { ...pay, rate: 0.3 }],
    },
    {
      id: 'timeout', chapter: t("Biện pháp", "Protection"),
      title: t("Dừng chờ sau 800 ms", "Stop waiting after 800 ms"),
      body: [t("Dịch vụ đơn hàng lưu trạng thái chờ thanh toán rồi trả luồng về nhóm. Khách có thể tra cứu đơn trong lúc hệ thống đối soát giao dịch.", "Orders records payment as pending and releases the thread. The shopper can look up the order while the system reconciles the payment.")],
      changes: [t("+ Phương án dự phòng khi hết giờ", "+ Pending status on timeout")],
      callout: { kind: 'tip', text: t("Hết giờ vẫn có thể đã thu tiền.", "A timeout can occur after a successful charge.") },
      metrics: stats(72, 820, '1×', 35), highlighted: ['orders'], flows: [checkout, pay],
    },
    {
      id: 'retry', chapter: t("Phục hồi", "Recovery"),
      title: t("Thử lại một lần khi lỗi thoáng qua", "Retry a transient failure once"),
      body: [t("Nếu dịch vụ vừa khởi động lại và báo 503, lần gọi sau có thể thành công. Chỉ thử khi còn thời gian và thao tác an toàn để lặp lại.", "A service returning 503 during restart may succeed moments later. Retry only when time remains and the operation is safe to repeat.")],
      changes: [t("~ Tỷ lệ thành công từ 72% lên 97%", "~ Success rises from 72% to 97%")],
      callout: { kind: 'tip', text: t("Sửa dữ liệu sai trước khi gửi lại yêu cầu bị từ chối vì lỗi định dạng.", "Correct malformed input before resubmitting it.") },
      metrics: stats(97, 950, '1.1×', 38), flows: [checkout, { ...pay, kind: 'retry', bounce: true }],
    },
    {
      id: 'storm', chapter: t("Sự cố", "Failure"),
      title: t("Bão thử lại", "Retry storm"),
      body: [t("Thanh toán quá tải. Ba lần thử lại ngay sau lần đầu tạo bốn lượt gọi cho một yêu cầu thất bại. Tải tăng đúng lúc dịch vụ cần nghỉ.", "Payments is overloaded. Three immediate retries after the initial attempt create four calls per failed request, adding pressure just when the service needs relief.")],
      changes: [t("~ Tải đạt 4×", "~ Load reaches 4×")],
      callout: { kind: 'tip', text: t("Ba tầng cùng thử tối đa bốn lượt có thể tạo 4 × 4 × 4 = 64 lượt ở tầng cuối.", "Three layers making up to four attempts each can produce 4 × 4 × 4 = 64 downstream calls.") },
      metrics: stats(18, 2400, '4×', 200), highlighted: ['pay'], flows: [checkout, { ...pay, kind: 'retry', rate: 7 }],
    },
    {
      id: 'backoff', chapter: t("Biện pháp", "Protection"),
      title: t("Giãn khoảng chờ", "Space out attempts"),
      body: [t("Tăng khoảng chờ cơ sở từ 100 lên 200 rồi 400 ms. Thêm độ lệch ngẫu nhiên để các máy khách không gửi cùng lúc. Giới hạn cả số lần lẫn ngân sách thử lại.", "Increase the base delay from 100 to 200 to 400 ms. Random variation spreads clients out. Cap attempts and reserve a limited retry budget.")],
      changes: [t("+ Ngân sách thử lại mục tiêu 10%", "+ Target retry budget of 10%")],
      metrics: stats(96, 1300, '1.2×', 45), flows: [checkout, { ...pay, kind: 'retry', rate: 0.8 }],
    },
    {
      id: 'open', chapter: t("Biện pháp", "Protection"),
      title: t("Mở bộ ngắt", "Open the breaker"),
      body: [t("Khi lỗi vượt ngưỡng, bộ ngắt từ chối cuộc gọi trong 1 ms. Sau 30 giây, nó chuyển sang hé mở để cho một lượt thăm dò đi qua.", "Above the failure threshold the breaker rejects calls in 1 ms. After 30 seconds it enters half-open state for a single probe.")],
      changes: [t("− Tạm dừng cuộc gọi thường", "− Ordinary calls suspended")],
      metrics: { ...stats(88, 25, '1×', 6), payLoad: t('Tạm nghỉ', 'Resting') },
      visible: guarded, highlighted: ['gate'], flows: [
        checkout, { route: ['orders', 'gate'], kind: 'stop', caption: t('Trả lỗi ngay', 'Fail fast') },
        { route: ['gate', 'pay'], kind: 'probe', rate: 0.3, caption: t('Thử sau 30 giây', 'Probe after 30 seconds') },
      ],
    },
    {
      id: 'closed', chapter: t("Phục hồi", "Recovery"),
      title: t("Đóng lại khi thăm dò thành công", "Close after a successful probe"),
      body: [t("Thanh toán đã hồi phục. Tăng dần lượng đơn đi qua bộ ngắt và xử lý các đơn đang chờ trong hàng đợi.", "Payments has recovered. Ramp traffic up gradually and drain queued pending orders.")],
      changes: [t("~ Hé mở rồi đóng", "~ Half-open to closed")],
      metrics: stats(99, 180, '1×', 30), highlighted: ['gate'], flows: normal,
    },
    {
      id: 'key', chapter: t("Biện pháp", "Protection"),
      title: t("Một lần thu cho mỗi giao dịch", "One charge per operation"),
      body: [t("Nếu phản hồi bị mất sau khi trừ tiền, gửi lại cùng khóa giao dịch. Dịch vụ thanh toán nhận diện yêu cầu trùng và trả kết quả đã lưu.", "If the reply disappears after a charge, reuse the operation key. Payments recognizes the duplicate and returns the stored result.")],
      changes: [t("+ Khóa chống thu trùng", "+ Idempotency key")],
      metrics: stats(99, 180, '1×', 30), highlighted: ['pay'], flows: [checkout, { ...through, kind: 'retry', caption: t('Dùng lại khóa', 'Reuse key') }],
    },
    {
      id: 'deadline', chapter: t("Biện pháp", "Protection"),
      title: t("Chuyển tiếp hạn chót", "Propagate the deadline"),
      body: [t("Khách chỉ đợi 2 giây. Sau 1,8 giây xử lý, còn tối đa 200 ms cho các bước sau. Dừng khi hết thời gian.", "The shopper waits two seconds. After 1.8 seconds of work, downstream steps share at most 200 ms. Stop when time runs out.")],
      changes: [t("~ Giới hạn theo thời gian còn lại", "~ Bound calls by remaining time")],
      metrics: stats(99, 180, '1×', 28), flows: normal,
    },
    {
      id: 'pools', chapter: t("Biện pháp", "Protection"),
      title: t("Tách nhóm luồng", "Isolate thread pools"),
      body: [t("Dành 40 luồng cho thanh toán, 40 cho kho và 120 cho việc khác. Dù thanh toán chiếm trọn nhóm riêng, kho vẫn nhận yêu cầu.", "Reserve 40 threads for payments, 40 for inventory and 120 for other work. Even a saturated payment pool leaves inventory available.")],
      changes: [t("+ Nhóm riêng cho từng dịch vụ", "+ Dedicated pools")],
      metrics: { ...stats(92, 820, '1×', 40), threads: t('Thanh toán bận 40/40, phần còn lại rảnh', 'Payments 40/40 busy, rest free') },
      visible: [...direct, 'stock'], highlighted: ['pay'], flows: [
        checkout, { ...pay, rate: 0.5 }, { route: ['orders', 'stock'], kind: 'call', caption: t('Kiểm kho', 'Check stock'), bounce: true },
      ],
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Chọn biện pháp theo kiểu lỗi", "Match protection to failure"),
      body: [t("Giới hạn chờ và tách nhóm để giữ tài nguyên. Khi lỗi thoáng qua, thử lại có giãn cách với cùng khóa. Khi lỗi kéo dài, mở bộ ngắt.", "Bound waits and isolate resources. Space out transient retries with the same key. Open the breaker for sustained failures.")],
      changes: [t("~ Trở lại tải bình thường", "~ Normal load restored")],
      metrics: stats(99, 180, '1×', 30), visible: guarded, flows: normal,
    },
  ],
};

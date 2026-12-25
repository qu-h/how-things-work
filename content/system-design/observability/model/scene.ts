import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const path = ['user', 'gateway', 'orders'];
const stock = { route: [...path, 'stock'], kind: 'request', caption: t('Kiểm kho', 'Check stock'), bounce: true };
const database = { route: ['orders', 'db'], kind: 'request', caption: t('Đọc đơn', 'Read order'), bounce: true };
const fraud = { route: [...path, 'pay', 'fraud'], kind: 'request', caption: t('Kiểm tra rủi ro', 'Check risk'), bounce: true };
const traffic = [stock, database, fraud];
const selected = { ...fraud, kind: 'selected', caption: t('Một yêu cầu được chọn', 'One selected request') };
const payment = t('Nhánh thanh toán', 'Payments path');
const metrics = t('Chỉ số', 'Metrics');
const signals = t('Chỉ số, nhật ký, dấu vết', 'Metrics, logs, traces');
const minutes = (n: number) => t(`${n} phút`, `${n} min`);
const snapshot = (p99: number, detect = 2, locate = 5) => ({
  p99, detect: minutes(detect), locate: minutes(locate), signals,
});

export const scene: SceneLesson = {
  id: 'observability',
  entities: [
    { id: 'user', kind: 'client', label: t('Khách', 'Shopper'), x: 72, y: 160 },
    { id: 'gateway', kind: 'server', label: t('Cổng vào', 'Gateway'), x: 215, y: 160 },
    { id: 'orders', kind: 'server', label: t('Đơn hàng', 'Orders'), x: 360, y: 160 },
    { id: 'stock', kind: 'server', label: t('Kho hàng', 'Inventory'), x: 505, y: 55 },
    { id: 'db', kind: 'database', label: t('Dữ liệu', 'Database'), x: 505, y: 265 },
    { id: 'pay', kind: 'bank', label: t('Thanh toán', 'Payments'), x: 505, y: 160 },
    { id: 'fraud', kind: 'server', label: t('Rủi ro', 'Risk API'), x: 648, y: 160 },
  ],
  links: [['user', 'gateway'], ['gateway', 'orders'], ['orders', 'stock'], ['orders', 'db'], ['orders', 'pay'], ['pay', 'fraud']],
  legend: {
    request: t('Yêu cầu', 'Request'), selected: t('Theo dõi', 'Follow'), error: t('Lỗi', 'Error'),
  },
  metrics: [
    { id: 'detect', label: t('Thời gian phát hiện', 'Time to detect'), direction: 'lower' },
    { id: 'locate', label: t('Vị trí hoặc thời gian khoanh vùng', 'Location or time to isolate'), direction: 'neutral' },
    { id: 'p99', label: t('Độ trễ đặt hàng p99', 'Checkout p99'), unit: ' ms', max: 2400, direction: 'lower' },
    { id: 'signals', label: t('Tín hiệu', 'Signals'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'slow', chapter: t("Triệu chứng", "Symptom"),
      title: t("Khách phải chờ ở đâu?", "Where do shoppers wait?"),
      body: [t("Sau hai giờ, phản ánh của khách mới đến nhóm vận hành. CPU các máy đều bình thường. Một đơn đi qua nhiều dịch vụ nên chưa thể xác định nơi gây chậm.", "Support reports reach operations after two hours. CPU looks normal across hosts. Several services share each checkout, leaving the delay unexplained.")],
      changes: [t("~ Phát hiện qua hỗ trợ khách hàng", "~ Detected through support")],
      metrics: { detect: t('2 giờ', '2 hours'), locate: null, p99: 2400, signals: t('Chưa có', 'None') }, flows: traffic,
    },
    {
      id: 'metrics', chapter: t("Đo lường", "Measurement"),
      title: t("So sánh từng dịch vụ", "Compare services"),
      body: [t("Theo phương pháp RED, mỗi dịch vụ ghi số yêu cầu mỗi giây, tỷ lệ lỗi và thời gian xử lý. Trên bảng theo dõi, kho và cơ sở dữ liệu đều nhanh. Nhánh thanh toán nổi bật vì p99 cao.", "RED records request rate, error share and duration per service. The dashboard shows fast inventory and database calls. High p99 singles out the payments path.")],
      changes: [t("+ Bảng chỉ số theo dịch vụ", "+ Per-service dashboard")],
      callout: { kind: 'tip', text: t("Trung bình thấp có thể che khuất những lượt chờ lâu.", "A low mean can hide long waits.") },
      metrics: { detect: minutes(5), locate: payment, p99: 2400, signals: metrics }, highlighted: ['pay'], flows: traffic,
    },
    {
      id: 'alert', chapter: t("Đo lường", "Measurement"),
      title: t("Cảnh báo theo trải nghiệm khách", "Alert on shopper experience"),
      body: [t("Đo tỷ lệ đơn hoàn tất dưới một giây. Mục tiêu 99,9% cho phép 0,1% trượt ngưỡng trong kỳ. Báo trực khi phần cho phép bị tiêu hao quá nhanh.", "Measure the share of checkouts under one second. A 99.9% target allows 0.1% to miss the threshold in the window. Page when this allowance is consumed too quickly.")],
      changes: [t("+ Cảnh báo theo ngân sách lỗi", "+ Error budget alert")],
      metrics: { detect: minutes(2), locate: payment, p99: 2400, signals: t('Chỉ số và cảnh báo', 'Metrics and alerts') }, highlighted: ['user'], flows: traffic,
    },
    {
      id: 'logs', chapter: t("Điều tra", "Investigation"),
      title: t("Lọc nhật ký theo mã yêu cầu", "Filter logs by request ID"),
      body: [t("Cổng vào gắn mã cho từng yêu cầu. Các dịch vụ ghi mã đó cùng thời điểm và trạng thái. Lọc một mã cho thấy thanh toán đang chờ kết quả kiểm tra gian lận.", "The gateway assigns a request ID. Services log it alongside timestamps and status. Filtering one ID suggests payments is waiting for a fraud check.")],
      changes: [t("+ Mã yêu cầu xuyên dịch vụ", "+ Shared request ID")],
      callout: { kind: 'tip', text: t("Dùng trường riêng cho mã và trạng thái để lọc chính xác.", "Use separate ID and status fields for precise filtering.") },
      metrics: { detect: minutes(2), locate: t('Nghi ngờ API rủi ro', 'Risk API suspected'), p99: 2400, signals: t('Chỉ số và nhật ký', 'Metrics and logs') },
      highlighted: ['pay', 'fraud'], flows: [stock, database, { ...selected, rate: 0.35 }],
    },
    {
      id: 'trace', chapter: t("Điều tra", "Investigation"),
      title: t("Đo thời gian từng chặng", "Time each hop"),
      body: [t("Dấu vết phân tán nối các đoạn xử lý bằng một mã chung. Mỗi đoạn có thời điểm bắt đầu và thời lượng. Trong yêu cầu mất 2,4 giây, riêng lượt gọi kiểm tra gian lận chiếm 2,1 giây.", "A distributed trace joins spans under a common ID. Each span records a start and duration. In this 2.4-second request the fraud check occupies 2.1 seconds.")],
      changes: [t("~ Khoanh vùng trong 5 phút", "~ Isolated in 5 minutes")],
      callout: { kind: 'tip', text: t("Không cộng thời lượng đoạn con vào đoạn cha đã bao gồm nó.", "Avoid adding a child span to a parent that already includes it.") },
      metrics: snapshot(2400), highlighted: ['fraud'], flows: [stock, database, { ...selected, rate: 0.45 }],
    },
    {
      id: 'fix', chapter: t("Khắc phục", "Mitigation"),
      title: t("Đo lại sau thay đổi", "Measure again after the fix"),
      body: [t("Giới hạn cuộc gọi kiểm tra ở 300 ms, dùng lại điểm rủi ro gần đây khi phù hợp và chuyển ca chậm sang rà soát. Bảng theo dõi ghi nhận p99 còn 310 ms và cảnh báo đã tắt.", "Cap risk calls at 300 ms, reuse eligible recent scores and route slow cases to review. The dashboard shows p99 at 310 ms and the alert clears.")],
      changes: [t("~ p99 giảm 2.090 ms", "~ p99 falls by 2,090 ms")],
      metrics: snapshot(310), highlighted: ['pay'], flows: [stock, database, { ...fraud, rate: 2 }],
    },
    {
      id: 'incident', chapter: t("Sự cố mới", "New incident"),
      title: t("Lỗi tăng lúc 03:12", "Errors spike at 03:12"),
      body: [t("Lỗi đặt hàng tăng từ 0,1% lên 6%. Kho hàng vừa đổi cấu hình lúc 03:10. Nhóm khôi phục cấu hình cũ lúc 03:16 để giảm tác động rồi kiểm tra giả thuyết.", "Checkout errors jump from 0.1% to 6%. Inventory configuration changed at 03:10. The team rolls it back at 03:16 to reduce impact, then investigates the hypothesis.")],
      changes: [t("~ Lỗi tập trung ở kho hàng", "~ Errors concentrated in inventory")],
      metrics: snapshot(900, 1, 4), highlighted: ['stock'], flows: [{ ...stock, kind: 'error', caption: t('Kiểm kho thất bại', 'Stock check failed') }, database, fraud],
    },
    {
      id: 'review', chapter: t("Phòng ngừa", "Prevention"),
      title: t("Rút kinh nghiệm sau sự cố", "Learn from the incident"),
      body: [t("Ghi lại diễn biến, ảnh hưởng và cách cấu hình lỗi lọt qua kiểm tra. Nhóm quyết định thử cấu hình trên một phần nhỏ lưu lượng trước khi áp dụng rộng.", "Document the timeline, impact and how the faulty configuration escaped checks. The team decides to test configuration on a small traffic share before broad rollout.")],
      changes: [t("+ Thử nghiệm cấu hình theo nhóm nhỏ", "+ Canary rollout for configuration")],
      metrics: snapshot(310, 1, 4), highlighted: ['stock'], flows: traffic,
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Từ tín hiệu đến quyết định", "From evidence to action"),
      body: [t("Trở lại tình huống thanh toán. Chỉ số giúp chọn nhánh, nhật ký cho biết sự kiện và dấu vết đo khoảng chờ. Chuẩn bị cả ba trước khi xảy ra sự cố.", "Return to the payments case. Metrics narrow the search, logs describe events and traces time the wait. Set up all three before an incident.")],
      changes: [t("~ Xem lại tình huống thanh toán", "~ Revisit payments")],
      metrics: snapshot(310), flows: [stock, database, selected],
    },
  ],
};

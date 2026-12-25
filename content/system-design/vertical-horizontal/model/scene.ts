import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const servers = ['a', 'b', 'c', 'd'];
const all = ['users', ...servers];
const single = { visible: ['users', 'a'], highlighted: ['a'] };
const send = (id: string, rate = 1): SceneFlow => ({
  route: ['users', id], kind: 'request', caption: t('Có phản hồi', 'Response received'), bounce: true, rate,
});
const failed = (id: string): SceneFlow => ({
  route: ['users', id], kind: 'failure', caption: t('Hết thời gian chờ', 'Timeout'),
});
const pool = servers.map(id => send(id));

export const scene: SceneLesson = {
  id: 'vertical-horizontal',
  entities: [
    { id: 'users', kind: 'client', label: t('Người dùng', 'Users'), x: 95, y: 160 },
    ...servers.map((id, i) => ({
      id, kind: 'server' as const, x: 590, y: 40 + i * 80,
      label: t('Máy ' + id.toUpperCase(), 'Server ' + id.toUpperCase()),
    })),
  ],
  links: servers.map(id => ['users', id] as const),
  legend: { request: t('Yêu cầu', 'Request'), failure: t('Lỗi', 'Failure') },
  metrics: [
    { id: 'users', label: t('Người dùng', 'Users'), direction: 'neutral' },
    { id: 'rps', label: t('Yêu cầu mỗi giây', 'Requests per second'), direction: 'neutral' },
    { id: 'p95', label: t('Độ trễ p95', 'p95 latency'), unit: ' ms', direction: 'lower' },
    { id: 'errors', label: t('Tỷ lệ lỗi', 'Error rate'), unit: '%', max: 100, direction: 'lower' },
    { id: 'cost', label: t('Chi phí tháng', 'Monthly cost'), unit: ' USD', direction: 'lower' },
  ],
  steps: [
    {
      id: 'single', chapter: t("Một máy", "One machine"),
      title: t("Một máy phục vụ cả ứng dụng", "One server runs the app"),
      body: [t("Với 100 người dùng, máy A chỉ nhận 4 yêu cầu mỗi giây. CPU bận khoảng 1%.", "With 100 users, A gets four requests per second and uses about 1% CPU.")],
      changes: [t("~ CPU ở mức 1%", "~ CPU at 1%")],
      metrics: { users: 100, rps: 4, p95: 80, errors: 0, cost: 150 },
      ...single, flows: [send('a')],
    },
    {
      id: 'surge', chapter: t("Một máy", "One machine"),
      title: t("Hàng đợi kéo dài", "The queue grows"),
      body: [t("Máy xử lý được khoảng 400 yêu cầu mỗi giây nhưng nhận 480. Khi hàng đợi kéo dài, một số yêu cầu hết hạn.", "A can handle about 400 requests per second but receives 480. Some requests time out while waiting.")],
      changes: [t("~ CPU đạt 100%", "~ CPU reaches 100%")],
      metrics: { users: 12000, rps: 480, p95: 2400, errors: 17, cost: 150 },
      ...single, flows: [send('a', 3)],
    },
    {
      id: 'upgrade', chapter: t("Một máy", "One machine"),
      title: t("Tăng tài nguyên cho A", "Give A more resources"),
      body: [t("Nâng từ 4 lên 16 CPU ảo giúp A xử lý kịp lượng việc cũ. Chi phí tháng tăng gấp bốn.", "Moving from 4 to 16 virtual CPUs lets A keep up with the same demand. Monthly cost quadruples.")],
      changes: [t("~ CPU giảm còn 30%", "~ CPU falls to 30%")],
      metrics: { users: 12000, rps: 480, p95: 110, errors: 0, cost: 600 },
      ...single, flows: [send('a', 3)],
    },
    {
      id: 'limit', chapter: t("Một máy", "One machine"),
      title: t("Chạm trần phần cứng", "Hit the hardware ceiling"),
      body: [t("Ở 20.000 yêu cầu mỗi giây, ngay cả máy lớn nhất trong ví dụ cũng quá tải. Các lõi vẫn phải chờ nhau khi dùng chung ổ đĩa.", "At 20,000 requests per second even the largest machine here falls behind. Cores still contend for the same disk.")],
      changes: [t("~ Lỗi lên 12%", "~ Errors reach 12%")],
      metrics: { users: 500000, rps: 20000, p95: 3100, errors: 12, cost: 7200 },
      ...single, flows: [send('a', 4)],
    },
    {
      id: 'outage', chapter: t("Một máy", "One machine"),
      title: t("Máy duy nhất ngừng chạy", "The only server stops"),
      body: [t("A mất điện. Không có phản hồi thành công nào để tính p95.", "A loses power. There are no successful responses from which to calculate p95.")],
      changes: [t("− Mất máy A", "− A unavailable")],
      metrics: { users: 500000, rps: 20000, p95: null, errors: 100, cost: 7200 },
      ...single, flows: [failed('a')],
    },
    {
      id: 'pool', chapter: t("Cụm máy", "Server pool"),
      title: t("Chia việc cho bốn máy", "Share work across four servers"),
      body: [t("Bốn máy cùng chạy một phiên bản ứng dụng, mỗi máy có 96 CPU ảo. Chia đều tải thì mỗi máy nhận 5.000 yêu cầu mỗi giây.", "Four servers run the same app with 96 virtual CPUs each. An even split gives each 5,000 requests per second.")],
      changes: [t("+ Bốn máy cùng phục vụ", "+ Four servers serving")],
      metrics: { users: 500000, rps: 20000, p95: 95, errors: 0, cost: 14400 },
      visible: all, flows: pool,
    },
    {
      id: 'night', chapter: t("Điều chỉnh tải", "Adapting to demand"),
      title: t("Dư công suất lúc 4 giờ sáng", "Idle capacity at 4 a.m."),
      body: [t("Lưu lượng chỉ còn một phần mười. Cả bốn máy vẫn bật và mỗi CPU chỉ bận khoảng 5%.", "Traffic falls to a tenth of peak. All four machines stay on at about 5% CPU each.")],
      changes: [t("~ Còn 2.000 yêu cầu mỗi giây", "~ Down to 2,000 requests per second")],
      metrics: { users: 50000, rps: 2000, p95: 90, errors: 0, cost: 14400 },
      flows: servers.map(id => send(id, 0.5)),
    },
    {
      id: 'autoscale', chapter: t("Điều chỉnh tải", "Adapting to demand"),
      title: t("Thu nhỏ cụm vào ban đêm", "Shrink the pool overnight"),
      body: [t("Bộ tự động điều chỉnh giữ ít nhất hai máy để dự phòng và bổ sung máy vào giờ cao điểm. Chi phí hiển thị là trung bình tháng.", "The autoscaler keeps at least two servers for redundancy and adds more at peak hours. Cost reflects a monthly average.")],
      changes: [t("− Tạm dừng C và D", "− Pause C and D")],
      metrics: { users: 50000, rps: 2000, p95: 90, errors: 0, cost: 10800 },
      visible: ['users', 'a', 'b'], flows: pool.slice(0, 2),
    },
    {
      id: 'sale', chapter: t("Điều chỉnh tải", "Adapting to demand"),
      title: t("Máy mới chưa kịp sẵn sàng", "New servers arrive too late"),
      body: [t("Lượt truy cập tăng gấp năm trong hai phút. Bốn máy mới cần ba phút để khởi động nên sơ đồ chỉ hiện hai máy đang phục vụ.", "Demand grows fivefold in two minutes. Four new servers need three minutes to warm up, so only the two serving machines appear.")],
      changes: [t("~ Lỗi tạm thời lên 36%", "~ Temporary errors reach 36%")],
      metrics: { users: 750000, rps: 30000, p95: 2800, errors: 36, cost: 21600 },
      visible: ['users', 'a', 'b'], flows: [send('a', 4), send('b', 4)],
    },
    {
      id: 'pinned', chapter: t("Cụm máy", "Server pool"),
      title: t("Một nhóm vẫn gửi đến B", "One group still targets B"),
      body: [t("B hỏng nhưng một trong bốn nhóm bằng nhau vẫn dùng địa chỉ của B. Cần bộ cân bằng tải để chuyển yêu cầu sang máy còn hoạt động.", "B fails but one of four equal groups keeps using its address. A load balancer can redirect traffic to healthy machines.")],
      changes: [t("− B ngừng trả lời", "− B stops responding")],
      metrics: { users: 500000, rps: 20000, p95: 95, errors: 25, cost: 14400 },
      visible: all, highlighted: ['b'], flows: [pool[0]!, failed('b'), ...pool.slice(2)],
    },
    {
      id: 'recap', chapter: t("Cụm máy", "Server pool"),
      title: t("Chọn cách mở rộng", "Choose a scaling strategy"),
      body: [t("Khi B phục hồi, cả bốn nhánh lại nhận việc. Nâng cấp một máy đơn giản hơn, còn thêm máy đòi hỏi chia được việc và trạng thái phiên.", "B recovers and all four paths work again. Upgrading one machine is simpler. Adding replicas requires distributable work and shared or portable session state.")],
      changes: [t("+ B phục hồi", "+ B returns")],
      metrics: { users: 500000, rps: 20000, p95: 95, errors: 0, cost: 14400 },
      visible: all, flows: pool,
    },
  ],
};

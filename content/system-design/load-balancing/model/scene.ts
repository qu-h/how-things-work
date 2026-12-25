import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const servers = ['a', 'b', 'c'];
const active = ['client', 'lb', ...servers];
const request = (id: string, via = 'lb'): SceneFlow => ({
  route: via === 'direct' ? ['client', id] : ['client', via, id],
  kind: 'request', caption: t('Xử lý', 'Serve'), bounce: true,
});
const pool = servers.map(id => request(id));

export const scene: SceneLesson = {
  id: 'load-balancing',
  entities: [
    { id: 'client', kind: 'client', label: t('Máy khách', 'Clients'), x: 85, y: 160 },
    { id: 'lb', kind: 'generic', label: t('Cân tải 1', 'Balancer 1'), x: 340, y: 85 },
    { id: 'backup', kind: 'generic', label: t('Cân tải 2', 'Balancer 2'), x: 340, y: 235 },
    ...servers.map((id, i) => ({
      id, kind: 'server' as const, x: 610, y: 60 + i * 100,
      label: t('Máy ' + id.toUpperCase(), 'Server ' + id.toUpperCase()),
    })),
  ],
  links: [
    ['client', 'b'], ['client', 'lb'], ['client', 'backup'], ['lb', 'backup'],
    ...servers.flatMap(id => [['lb', id] as const, ['backup', id] as const]),
  ],
  legend: {
    request: t('Yêu cầu', 'Request'), failure: t('Lỗi', 'Failure'),
    heavy: t('Báo cáo', 'Report'), probe: t('Kiểm tra', 'Probe'), beat: t('Tín hiệu', 'Heartbeat'),
  },
  metrics: [
    { id: 'users', label: t('Người dùng', 'Users'), direction: 'neutral' },
    { id: 'rps', label: t('Yêu cầu mỗi giây', 'Requests per second'), direction: 'neutral' },
    { id: 'p95', label: t('Độ trễ p95', 'p95 latency'), unit: ' ms', direction: 'lower' },
    { id: 'errors', label: t('Tỷ lệ lỗi', 'Error rate'), unit: '%', max: 100, direction: 'lower' },
    { id: 'healthy', label: t('Máy nhận việc', 'Eligible servers'), direction: 'higher' },
  ],
  steps: [
    {
      id: 'hotspot', chapter: t("Phân phối", "Distribution"),
      title: t("Mọi yêu cầu đều đến B", "Every request hits B"),
      body: [t("Tên miền chỉ trỏ tới B. Dù A và C rảnh, B vẫn phải nhận cả 6.000 yêu cầu mỗi giây.", "The domain points only to B. A and C sit idle while B receives all 6,000 requests per second.")],
      changes: [t("~ CPU của B đạt 100%", "~ B reaches 100% CPU")],
      metrics: { users: 200000, rps: 6000, p95: 1800, errors: 12, healthy: t("3 / 3", "3 / 3") },
      visible: ['client', ...servers], highlighted: ['b'], flows: [request('b', 'direct')],
    },
    {
      id: 'front', chapter: t("Phân phối", "Distribution"),
      title: t("Đặt bộ cân bằng tải ở cửa vào", "Add a load balancer"),
      body: [t("Bộ cân bằng tải nhận yêu cầu tại một địa chỉ chung, chọn máy xử lý rồi chuyển phản hồi về. Địa chỉ từng máy có thể thay đổi.", "A load balancer accepts traffic at one address, picks a server and relays the response. Individual server addresses can change.")],
      changes: [t("+ Một địa chỉ chung", "+ One shared address")],
      metrics: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: t("3 / 3", "3 / 3") },
      visible: active, highlighted: ['lb'], flows: pool,
    },
    {
      id: 'rotate', chapter: t("Phân phối", "Distribution"),
      title: t("Luân phiên A, B, C", "Rotate through A, B, C"),
      body: [t("Cách chia vòng tròn lần lượt chọn A, B, C rồi quay lại A. Khi máy ngang sức và việc tương tự nhau, mỗi máy nhận khoảng 2.000 yêu cầu mỗi giây.", "Round robin picks A, B, C and repeats. With similar servers and jobs each gets about 2,000 requests per second.")],
      changes: [t("~ Chia đều số lượt", "~ Equal request counts")],
      metrics: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: t("3 / 3", "3 / 3") },
      flows: pool.map((f, i) => ({ ...f, caption: t('Lượt ' + (i + 1), 'Turn ' + (i + 1)) })),
    },
    {
      id: 'heavy', chapter: t("Phân phối", "Distribution"),
      title: t("Việc nặng dồn vào B", "Slow jobs pile up on B"),
      body: [t("Xem trang mất 5 ms nhưng xuất báo cáo mất 5 giây. Nếu các lượt 2, 5, 8 đều là báo cáo thì B luôn nhận việc nặng.", "A page takes 5 ms and a report takes 5 seconds. If turns 2, 5 and 8 are reports, B gets every slow job.")],
      changes: [t("~ CPU của B lên 97%", "~ B reaches 97% CPU")],
      metrics: { users: 200000, rps: 6000, p95: 1200, errors: 3, healthy: t("3 / 3", "3 / 3") },
      highlighted: ['b'], flows: [request('a'), { ...request('b'), kind: 'heavy', rate: 0.3 }, request('c')],
    },
    {
      id: 'least', chapter: t("Phân phối", "Distribution"),
      title: t("Ưu tiên máy ít kết nối", "Prefer fewer connections"),
      body: [t("B giữ nhiều kết nối mở vì báo cáo chưa xong. Bộ cân bằng tải chọn máy có ít kết nối đang hoạt động nhất, ở lượt này là A.", "Reports keep connections open on B. Least connections picks the server with the fewest active connections, A for this turn.")],
      changes: [t("~ CPU của B còn 52%", "~ B drops to 52% CPU")],
      metrics: { users: 200000, rps: 6000, p95: 140, errors: 0, healthy: t("3 / 3", "3 / 3") },
      highlighted: ['a'], flows: [request('a')],
    },
    {
      id: 'checks', chapter: t("Dự phòng", "Redundancy"),
      title: t("Ngừng gửi việc cho C", "Stop sending work to C"),
      body: [t("C liên tiếp không trả lời kiểm tra sức khỏe. Bộ cân bằng tải tạm loại C và chỉ đưa C trở lại khi kiểm tra đạt.", "C repeatedly fails health checks. The balancer excludes C until it passes the recovery checks.")],
      changes: [t("− C rời nhóm nhận việc", "− C leaves rotation")],
      metrics: { users: 200000, rps: 6000, p95: 150, errors: 0, healthy: t("2 / 3", "2 / 3") },
      highlighted: ['c'], flows: [request('a'), request('b'), { route: ['lb', 'c'], kind: 'probe', caption: t('Không trả lời', 'No response') }],
    },
    {
      id: 'lost', chapter: t("Dự phòng", "Redundancy"),
      title: t("Cửa vào duy nhất bị hỏng", "The only entry point fails"),
      body: [t("C đã phục hồi nhưng bộ cân bằng tải dừng chạy. Cả ba máy đều có thể xử lý việc mà không yêu cầu nào tới được.", "C has recovered but the balancer stops. All three servers are ready, yet no request reaches them.")],
      changes: [t("− Mất cửa vào", "− Entry point down")],
      metrics: { users: 200000, rps: 6000, p95: null, errors: 100, healthy: t("3 / 3", "3 / 3") },
      highlighted: ['lb'], flows: [{ route: ['client', 'lb'], kind: 'failure', caption: t('Mất kết nối', 'Connection lost') }],
    },
    {
      id: 'standby', chapter: t("Dự phòng", "Redundancy"),
      title: t("Theo dõi bằng tín hiệu định kỳ", "Monitor with heartbeats"),
      body: [t("Hai bộ cân bằng tải dùng chung địa chỉ IP ảo. Bộ 1 giữ địa chỉ và chuyển việc. Bộ 2 theo dõi tín hiệu mỗi giây.", "Two balancers share a virtual IP address. Unit 1 owns it and forwards requests. Unit 2 monitors a heartbeat every second.")],
      changes: [t("+ Bộ 2 dự phòng", "+ Standby unit 2")],
      metrics: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: t("3 / 3", "3 / 3") },
      added: ['backup'], flows: [...pool, { route: ['lb', 'backup'], kind: 'beat', caption: t('Mỗi giây', 'Every second') }],
    },
    {
      id: 'takeover', chapter: t("Dự phòng", "Redundancy"),
      title: t("Bộ 2 tiếp quản địa chỉ", "Unit 2 takes over"),
      body: [t("Khi mất tín hiệu đủ lâu, bộ 2 tiếp quản IP ảo. Máy khách vẫn dùng địa chỉ cũ dù một số yêu cầu đang truyền có thể cần gửi lại.", "After missed heartbeats, unit 2 takes the virtual IP. Clients keep the address, though some in-flight requests may need retries.")],
      changes: [t("~ IP ảo chuyển sang bộ 2", "~ Virtual IP moves to unit 2")],
      metrics: { users: 200000, rps: 6000, p95: 95, errors: 0, healthy: t("3 / 3", "3 / 3") },
      removed: ['lb'], highlighted: ['backup'], flows: servers.map(id => request(id, 'backup')),
    },
    {
      id: 'path', chapter: t("Vận hành", "Operations"),
      title: t("Chọn đích theo đường dẫn", "Route by path"),
      body: [t("Ở tầng 4, quyết định dựa trên địa chỉ và cổng. Ở tầng 7, bộ cân bằng tải đọc được đường dẫn HTTP để gửi ảnh tới C và yêu cầu API tới A hoặc B.", "Layer 4 uses addresses and ports. At layer 7 the balancer reads HTTP paths to send images to C and API calls to A or B.")],
      changes: [t("~ C phục vụ ảnh", "~ C serves images")],
      metrics: { users: 200000, rps: 6000, p95: 85, errors: 0, healthy: t("3 / 3", "3 / 3") },
      visible: active, flows: servers.map(id => ({ ...request(id), caption: id === 'c' ? t('/images/', '/images/') : t('/api/', '/api/') })),
    },
    {
      id: 'drain', chapter: t("Vận hành", "Operations"),
      title: t("Cập nhật lần lượt", "Roll out one server at a time"),
      body: [t("Trong cụm ứng dụng, C đã chạy bản 2. B hoàn tất việc cũ trước khi cập nhật. Chỉ khi B vượt kiểm tra mới đến lượt A.", "In the app pool C runs version 2. B finishes existing work before updating. A waits until B passes its checks.")],
      changes: [t("− B tạm ngừng nhận việc mới", "− B pauses new admissions")],
      metrics: { users: 200000, rps: 6000, p95: 95, errors: 0, healthy: t("2 / 3", "2 / 3") },
      highlighted: ['b'], flows: [request('a'), request('c')],
    },
    {
      id: 'recap', chapter: t("Vận hành", "Operations"),
      title: t("Kiểm tra cả đường đi", "Check the entire path"),
      body: [t("Cả ba máy đã trở lại. Theo dõi riêng cửa vào, tình trạng máy và lượng việc trên từng kết nối để phát hiện nơi tắc nghẽn.", "All servers have returned. Check entry availability, server health and work per connection separately to locate bottlenecks.")],
      changes: [t("+ Cả ba máy nhận việc", "+ All three accept work")],
      metrics: { users: 200000, rps: 6000, p95: 90, errors: 0, healthy: t("3 / 3", "3 / 3") },
      flows: pool,
    },
  ],
};

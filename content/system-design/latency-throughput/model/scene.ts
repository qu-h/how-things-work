import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const work: SceneFlow = { route: ['user', 'app'], kind: 'work', bounce: true, caption: t('Gửi và nhận', 'Request and reply') };
const wait: SceneFlow = { route: ['user', 'queue', 'app'], kind: 'wait', caption: t('Xếp hàng', 'Queue for service') };
const direct = ['user', 'app'];

export const scene: SceneLesson = {
  id: 'latency-throughput',
  entities: [
    { id: 'user', kind: 'client', label: t("Máy khách", "Client"), x: 90, y: 160 },
    { id: 'queue', kind: 'queue', label: t("Hàng đợi", "Queue"), x: 330, y: 65 },
    { id: 'app', kind: 'server', label: t("Máy chủ", "Server"), x: 330, y: 220 },
    { id: 'one', kind: 'server', label: t("Chỉ mục A", "Index A"), x: 610, y: 70 },
    { id: 'two', kind: 'server', label: t("Chỉ mục B", "Index B"), x: 610, y: 245 },
    { id: 'db', kind: 'database', label: t("Kho sự kiện", "Event store"), x: 610, y: 160 },
  ],
  links: [["user","app"], ["user","queue"], ["queue","app"], ["app","one"], ["app","two"], ["app","db"]],
  legend: { work: t('Xử lý', 'Work'), wait: t('Chờ', 'Wait'), tail: t('Nhánh chậm', 'Slow branch') },
  metrics: [
    { id: 'p50', label: t("Độ trễ p50", "p50 latency"), max: 900, unit: ' ms', direction: 'lower' },
    { id: 'p99', label: t("Độ trễ p99", "p99 latency"), max: 4200, unit: ' ms', direction: 'lower' },
    { id: 'throughput', label: t("Thông lượng", "Throughput"), max: 50000, unit: ' /s', direction: 'neutral' },
    { id: 'util', label: t("Mức bận", "Utilization"), max: 100, unit: '%', direction: 'neutral' },
  ],
  steps: [
    {
      id: 'light', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Một lượt hay cả dòng yêu cầu?", "One trip or many?"),
      body: [t("Một yêu cầu mất bao lâu là câu hỏi về độ trễ. Đếm số lượt hoàn tất trong một giây cho biết thông lượng, ở đây là 50.", "Latency times a single round trip. Throughput counts completions in a second, here 50.")],
      changes: [t("~ Tải nhẹ", "~ Light load")],
      metrics: { p50: 120, p99: 180, throughput: 50, util: 10 },
      visible: direct, flows: [work],
    },
    {
      id: 'busy', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Bắt đầu phải chờ", "Waiting begins"),
      body: [t("Máy xử lý 350 trong khả năng 500 yêu cầu mỗi giây. Các lượt đến cùng lúc phải chờ dù máy có lúc rảnh.", "The server finishes 350 of a possible 500 requests per second. Simultaneous arrivals wait even with occasional idle time.")],
      changes: [t("~ Còn 30% dự phòng", "~ 30% spare")],
      metrics: { p50: 160, p99: 600, throughput: 350, util: 70 },
      added: ['queue'], flows: [wait],
    },
    {
      id: 'burst', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Hàng đợi kéo dài", "A growing queue"),
      body: [t("Ở mức 480 lượt mỗi giây chỉ còn dư 20. Sau một đợt tăng tải, hàng đợi rút chậm và p99 lên 4.200 ms.", "At 480 per second only 20 slots remain. Bursts drain slowly and p99 reaches 4,200 ms.")],
      changes: [t("~ Còn 4% dự phòng", "~ 4% spare")],
      metrics: { p50: 900, p99: 4200, throughput: 480, util: 96 },
      highlighted: ['queue'], flows: [{ ...wait, rate: 0.3 }],
    },
    {
      id: 'tail', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Nhìn vào nhóm chậm", "Inspect the tail"),
      body: [t("Ở mức bận 70%, trung bình khoảng 180 ms che khuất p99 là 600 ms. Với 30 lượt độc lập, xác suất ít nhất một lượt vượt p99 xấp xỉ 26%.", "At 70% utilization a mean near 180 ms hides a 600 ms p99. With 30 independent calls the chance of at least one exceeding p99 is about 26%.")],
      changes: [t("~ Về mức bận 70%", "~ Back to 70% busy")],
      metrics: { p50: 160, p99: 600, throughput: 350, util: 70 },
      flows: [work, { ...wait, kind: 'tail', rate: 0.5 }],
    },
    {
      id: 'cores', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Tăng công suất", "Add capacity"),
      body: [t("Công suất tăng lên 1.000 lượt mỗi giây. Nhu cầu vẫn là 350 nên máy chỉ bận 35% và p99 giảm còn 190 ms.", "Capacity rises to 1,000 per second. Demand stays at 350, leaving utilization at 35% and p99 at 190 ms.")],
      changes: [t("~ Gấp đôi công suất", "~ Double capacity")],
      metrics: { p50: 120, p99: 190, throughput: 350, util: 35 },
      visible: direct, flows: [work],
    },
    {
      id: 'ocean', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Qua đại dương", "Cross an ocean"),
      body: [t("Với 5.600 km và khoảng 200 km mỗi ms trong sợi quang, đi về cần ít nhất 56 ms. Đường thực tế trong ví dụ thêm 75 ms.", "At about 200 km per ms in fiber, 5,600 km each way takes at least 56 ms. The example path adds 75 ms.")],
      changes: [t("~ Thêm 75 ms", "~ Add 75 ms")],
      metrics: { p50: 195, p99: 265, throughput: 350, util: 35 },
      flows: [{ ...work, rate: 0.6 }],
    },
    {
      id: 'flight', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Bao nhiêu lượt đang chờ kết quả?", "How many are in flight?"),
      body: [t("Trở về đường gần. Giả sử độ trễ trung bình là 0,12 giây, ta có 350 × 0,12 = 42 lượt trong hệ thống. Nếu trung bình lên một giây thì cần chỗ cho 350 lượt.", "Back nearby, assume a mean of 0.12 seconds. That gives 350 × 0.12 = 42 requests in the system. A one-second mean would imply 350.")],
      changes: [t("~ Trở về gần", "~ Back nearby")],
      metrics: { p50: 120, p99: 190, throughput: 350, util: 35 },
      flows: [work],
    },
    {
      id: 'fan', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Đợi nhánh cuối", "Wait for the last branch"),
      body: [t("Tìm kiếm cần đủ 100 phản hồi độc lập. Nếu mỗi nhánh có 1% khả năng chậm thì khoảng 63% lượt tìm kiếm gặp nhánh chậm. Hình chỉ vẽ hai nhánh.", "Search needs all 100 independent replies. With a 1% slow chance per branch, about 63% of searches encounter a slow branch. Only two are drawn.")],
      changes: [t("~ Chờ đủ nhánh", "~ Wait for all")],
      metrics: { p50: 380, p99: 900, throughput: 350, util: 40 },
      added: ['one', 'two'], flows: [work, { ...work, route: ['app', 'one'] }, { ...work, route: ['app', 'two'], kind: 'tail', rate: 0.3 }],
    },
    {
      id: 'batch', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Gom sự kiện", "Batch events"),
      body: [t("Chuyển sang đếm dòng ghi mỗi giây. Gom 100 dòng mỗi lô giúp tăng từ 2.000 lên 50.000, đổi lại sự kiện có thể chờ thêm 50 ms.", "Now count rows written per second. Batches of 100 raise throughput from 2,000 to 50,000 rows per second while events may wait an extra 50 ms.")],
      changes: [t("~ Đếm dòng ghi", "~ Count rows")],
      metrics: { p50: 140, p99: 210, throughput: 50000, util: 35 },
      visible: [...direct, 'db'], flows: [work, { route: ['app', 'db'], kind: 'work', caption: t('Ghi 100 dòng', 'Write 100 rows') }],
    },
    {
      id: 'recap', chapter: t("Độ trễ và thông lượng", "Latency & Throughput"),
      title: t("Giữ công suất dự phòng", "Keep spare capacity"),
      body: [t("Quay lại 350 yêu cầu mỗi giây trên máy lớn. Đối chiếu p99 với máy nhỏ để thấy lợi ích khi tải tăng đột ngột.", "Return to 350 requests per second on the larger server. Compare p99 with the smaller server to see the benefit during bursts.")],
      changes: [t("~ Đếm yêu cầu", "~ Count requests")],
      metrics: { p50: 120, p99: 190, throughput: 350, util: 35 },
      visible: direct, flows: [work],
    },
  ],
};

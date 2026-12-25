import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const limit = t('Hạn mức', 'Quotas');
const scale = t('Mở rộng', 'Scaling');
const direct: SceneFlow = { kind: 'pass', route: ['user','api'], caption: t('Giao dịch', 'Transaction') };
const normal = { ...direct, route: ['user','gate','api'] };
const script = { ...normal, route: ['job','gate','api'], caption: t('Trong hạn mức', 'Within quota') };
const reject: SceneFlow = { kind: 'deny', route: ['gate','job'], caption: t('Vượt hạn mức', 'Over quota') };
const filtered = [normal, script, reject];
const count: SceneFlow = { kind: 'check', route: ['gate','store'], bounce: true, caption: t('Trừ lượt', 'Debit quota') };
const steady = { abuser: 5000, served: 99, apiCpu: 45, limited: 4990 };
const calm = { abuser: 10, served: 100, apiCpu: 38, limited: 0 };

export const scene: SceneLesson = {
  id: 'rate-limiting',
  entities: [
    { id: 'user', kind: 'client', label: t('Người dùng', 'User'), x: 85, y: 55 },
    { id: 'job', kind: 'client', label: t('Tác vụ', 'Job'), x: 85, y: 255 },
    { id: 'gate', kind: 'server', label: t('Cổng A', 'Gateway A'), x: 330, y: 85 },
    { id: 'other', kind: 'server', label: t('Cổng B', 'Gateway B'), x: 330, y: 255 },
    { id: 'api', kind: 'server', label: t('API', 'API'), x: 620, y: 65 },
    { id: 'store', kind: 'cache', label: t('Bộ đếm', 'Counter'), x: 620, y: 245 },
  ],
  links: [['user','api'], ['job','api'], ['user','gate'], ['job','gate'], ['gate','api'],
    ['gate','store'], ['other','store'], ['job','other'], ['other','api']],
  legend: { pass: t('Yêu cầu', 'Request'), deny: t('HTTP 429', 'HTTP 429'),
    check: t('Hạn mức', 'Quota'), shed: t('Giảm tải', 'Shedding') },
  metrics: [
    { id: 'abuser', label: t('Lượt từ tác vụ mỗi giây', 'Job requests per second'), direction: 'neutral' },
    { id: 'served', label: t('Yêu cầu thường thành công', 'Regular requests served'), unit: '%', max: 100, direction: 'higher' },
    { id: 'apiCpu', label: t('CPU của API', 'API CPU'), unit: '%', max: 100, direction: 'lower' },
    { id: 'limited', label: t('Lượt bị loại mỗi giây', 'Dropped per second'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'loop', chapter: limit, visible: ['user','job','api'], metrics: { abuser: 5000, served: 61, apiCpu: 99, limited: 0 }, flows: [direct, { ...direct, route: ['job','api'], rate: 4, caption: t('Vòng lặp lỗi', 'Runaway loop') }],
      title: t("Một tác vụ chiếm máy chủ", "One job monopolizes the server"),
      body: [t("Một vòng lặp gửi 5.000 yêu cầu mỗi giây. CPU gần kín khiến nhiều giao dịch hết thời gian chờ.", "A loop sends 5,000 requests per second. Near saturation, many transactions time out.")],
      changes: [t("~ Chưa có hạn mức", "~ No quota yet")],
    },
    {
      id: 'gate', chapter: limit, added: ['gate'], metrics: steady, flows: filtered,
      title: t("Chặn tại cổng", "Reject at the gateway"),
      body: [t("Cổng cấp mỗi khách 10 lượt mỗi giây. Khi tải ổn định, 4.990 lượt dư nhận mã 429 trước khi tới API.", "Each client gets 10 requests per second. At steady load, 4,990 excess requests per second receive 429 before reaching the API.")],
      changes: [t("~ Áp hạn mức theo khách", "~ Apply per-client quotas")],
    },
    {
      id: 'bucket', chapter: limit, highlighted: ['gate'], metrics: steady, flows: filtered,
      title: t("Xô thẻ", "Token bucket"),
      body: [t("Xô chứa tối đa 10 thẻ, nạp 10 thẻ mỗi giây. Mỗi lượt lấy một thẻ. Xô rỗng thì cổng từ chối.", "The bucket holds ten tokens and refills at ten per second. A request spends one token. An empty bucket triggers rejection.")],
      changes: [t("~ Cho phép đợt ngắn", "~ Allow brief bursts")],
    },
    {
      id: 'windows', chapter: limit, highlighted: ['job'], metrics: steady, flows: filtered,
      title: t("Ranh giới cửa sổ", "Window boundaries"),
      body: [t("Cửa sổ cố định đặt lại bộ đếm mỗi kỳ. Hai đợt sát ranh giới có thể dùng hai hạn mức. Cửa sổ trượt xét cả khoảng vừa qua.", "A fixed window resets each period. Bursts across the boundary can spend two budgets. A sliding window checks the preceding interval.")],
      changes: [t("~ So sánh cách đếm", "~ Compare counting rules")],
    },
    {
      id: 'shared', chapter: scale, added: ['other','store'], metrics: steady, flows: [...filtered, count, { ...count, route: ['other','store'] }, { ...script, route: ['job','other','api'] }],
      title: t("Hai cổng, một hạn mức", "Two gateways, one quota"),
      body: [t("Hai cổng cùng kiểm tra và trừ lượt trong một thao tác nguyên tử. Nhờ vậy chúng không thể cùng cấp thẻ cuối.", "Both gateways check and debit the shared budget atomically. They cannot both spend the last token.")],
      changes: [t("~ Dùng chung bộ đếm", "~ Share the counter")],
    },
    {
      id: 'wait', chapter: limit, removed: ['other','store'], metrics: calm, flows: [normal, script],
      title: t("Chờ trước khi thử lại", "Wait before retrying"),
      body: [t("Nếu phản hồi 429 có Retry-After bằng 30, khách cần chờ 30 giây. Sau khi sửa vòng lặp, tác vụ gửi đều 10 lượt mỗi giây.", "A 429 with Retry-After set to 30 asks the client to wait 30 seconds. The corrected job now sends ten evenly spaced requests per second.")],
      changes: [t("~ Hết lượt bị chặn", "~ No more rejections")],
    },
    {
      id: 'tenant', chapter: scale, added: ['store'], metrics: { abuser: null, served: 99, apiCpu: 55, limited: 1200 }, flows: [...filtered, count],
      title: t("Hạn mức theo tổ chức", "Tenant quotas"),
      body: [t("Một đợt nhập dữ liệu của 10.000 người có thể chiếm 70% công suất dù từng người tuân thủ. Cổng kiểm tra thêm tổng của tổ chức.", "An import by 10,000 users can take 70% of capacity despite individual compliance. The gateway also checks the organization total.")],
      changes: [t("~ Thêm hạn mức tổng", "~ Add a tenant budget")],
    },
    {
      id: 'shed', chapter: scale, removed: ['store'], metrics: { abuser: null, served: 100, apiCpu: 82, limited: 2000 }, flows: [normal, { ...reject, kind: 'shed', caption: t('Hoãn việc nền', 'Defer background work') }],
      title: t("Giữ đường thanh toán", "Protect checkout"),
      body: [t("Khi tổng tải quá lớn, hệ thống loại 2.000 việc nền mỗi giây để giữ công suất cho giao dịch chính.", "Under aggregate overload the system drops 2,000 background tasks per second to reserve capacity for transactions.")],
      changes: [t("~ Ưu tiên giao dịch", "~ Prioritize transactions")],
    },
    {
      id: 'recap', chapter: limit, metrics: calm, flows: [normal, script],
      title: t("Trở lại tải ổn định", "Back to steady demand"),
      body: [t("Hạn mức giúp chia công suất công bằng. Khi tổng nhu cầu vượt khả năng xử lý, cần thêm quy tắc ưu tiên.", "Quotas share capacity fairly. When total demand exceeds capacity, priority rules also matter.")],
      changes: [t("~ Tác vụ chạy đều", "~ Job runs steadily")],
    },
  ],
};

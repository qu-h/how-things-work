import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'queue', kind: 'queue', x: 100, y: 155, label: t("Hàng đợi", "Queue") },
  { id: 'pool', kind: 'server', x: 410, y: 65, label: t("Máy xử lý", "Workers") },
  { id: 'failed', kind: 'server', x: 410, y: 190, label: t("Máy bị lỗi", "Crashed") },
  { id: 'extra', kind: 'server', x: 410, y: 275, label: t("Máy mới", "New worker") },
  { id: 'dlq', kind: 'queue', x: 410, y: 225, label: t("DLQ", "DLQ") },
  { id: 'done', kind: 'database', x: 625, y: 65, label: t("Đã xong", "Complete") },
  { id: 'discard', kind: 'generic', x: 410, y: 240, label: t("Đã xóa", "Deleted") },
];
const legend = {
  job: t("Video hợp lệ", "Valid job"),
  poison: t("Giao lại 7731", "Redeliver 7731"),
  park: t("Cách ly 7731", "Isolate 7731"),
  purge: t("Xóa tất cả", "Purge all"),
  remove: t("Xóa 7731", "Delete 7731"),
};

function frame(id: string, title: SceneText, highlighted: string[], flows: SceneFlow[],
  values: PracticeFrame['values']): PracticeFrame {
  const visible = new Set([...highlighted, ...flows.flatMap(flow => flow.route)]);
  const links: [string, string][] = [];
  for (const { route } of flows) {
    route.slice(1).forEach((to, index) => {
      const from = route[index]!;
      if (!links.some(([a, b]) => (a === from && b === to) || (a === to && b === from))) {
        links.push([from, to]);
      }
    });
  }
  return {
    values,
    scene: {
      id, legend, entities: entities.filter(node => visible.has(node.id)), links, metrics: [],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows, highlighted }],
    },
  };
}

export const scenario: ChoiceScenario = {
  id: 'practice-poison-message', kind: 'incident',
  brief: t("Có 4.200 video chờ chuyển mã, video lâu nhất đã chờ 40 phút. Mỗi lần máy xử lý dừng đột ngột, nhật ký đều ghi tác vụ 7731 với tệp hỏng. Sau 60 giây không có xác nhận, hàng đợi giao lại tác vụ cho máy khác.", "There are 4,200 videos waiting for transcoding. The oldest has waited 40 minutes. Every worker crash points to job 7731, a corrupt upload. After 60 seconds without an acknowledgement the queue delivers it to another worker."),
  ask: t("Làm sao xử lý tiếp các video khác mà vẫn giữ được tệp lỗi để điều tra?", "How can other videos progress while retaining the failed job for investigation?"),
  gauges: [
    { id: 'backlog', label: t("Tác vụ chờ", "Jobs waiting") },
    { id: 'oldest', label: t("Thời gian chờ lâu nhất", "Oldest job") },
    { id: 'workers', label: t("Máy hoạt động", "Workers up") },
    { id: 'lost', label: t("Video bị mất", "Videos lost") },
  ],
  start: frame('start', t("Lỗi lặp lại", "Repeated crash"), ["failed"], [
      { kind: 'job', rate: 0.5, route: ["queue","pool","done"], caption: legend.job },
      { kind: 'poison', rate: 1, route: ["queue","failed"], caption: legend.poison },
    ], {
      backlog: { value: t("4.200", "4,200"), tone: 'bad' },
      oldest: { value: t("40 phút", "40 min"), tone: 'bad' },
      workers: { value: t("2 trên 4", "2 of 4"), tone: 'bad' },
      lost: { value: t("0", "0"), tone: 'good' },
    }),
  options: [
    {
      id: 'add', verdict: 'bad',
      text: t("Thêm máy xử lý", "Add a worker"),
      explanation: t("Máy mới vẫn nhận cùng tệp hỏng. Chỉ ba trong năm máy hoạt động và số tác vụ chờ tăng lên 4.300.", "The new worker receives the same corrupt file. Only three of five workers are up and the backlog grows to 4,300."),
      outcome: frame('add', t("Máy mới cũng gặp lỗi", "New worker crashes"), ["failed","extra"], [
          { kind: 'job', rate: 0.6, route: ["queue","pool","done"], caption: legend.job },
          { kind: 'poison', rate: 1, route: ["queue","failed"], caption: legend.poison },
          { kind: 'poison', rate: 1, route: ["queue","extra"], caption: legend.poison },
        ], {
          backlog: { value: t("4.300", "4,300"), tone: 'bad' },
          oldest: { value: t("45 phút", "45 min"), tone: 'bad' },
          workers: { value: t("3 trên 5", "3 of 5"), tone: 'bad' },
          lost: { value: t("0", "0"), tone: 'good' },
        }),
    },
    {
      id: 'isolate', verdict: 'best',
      text: t("Chuyển sang DLQ sau ba lần thất bại", "Move jobs to a DLQ after three failures"),
      explanation: t("Tác vụ 7731 được giữ riêng để kiểm tra. Cả bốn máy tiếp tục xử lý video khác, thời gian chờ lâu nhất còn sáu phút.", "Job 7731 remains available for inspection. All four workers process other videos and the oldest wait falls to six minutes."),
      outcome: frame('isolate', t("Cách ly sau ba lần lỗi", "Isolate after three failures"), ["dlq"], [
          { kind: 'job', rate: 3, route: ["queue","pool","done"], caption: legend.job },
          { kind: 'park', rate: 0.25, route: ["queue","dlq"], caption: legend.park },
        ], {
          backlog: { value: t("Đang giảm", "draining"), tone: 'good' },
          oldest: { value: t("6 phút", "6 min"), tone: 'good' },
          workers: { value: t("4 trên 4", "4 of 4"), tone: 'good' },
          lost: { value: t("0 · 1 cách ly", "0 · 1 parked"), tone: 'good' },
        }),
    },
    {
      id: 'purge', verdict: 'bad',
      text: t("Xóa toàn bộ hàng đợi", "Purge the entire queue"),
      explanation: t("Cả 4.200 tác vụ biến mất, kể cả video hợp lệ. Hàng đợi trống không có nghĩa là video đã được xử lý. Tệp lỗi tiếp theo vẫn có thể gây sự cố.", "All 4,200 jobs disappear, including valid ones. An empty queue does not mean processing succeeded. The next corrupt upload can still cause a crash."),
      outcome: frame('purge', t("Hàng đợi trống", "Empty queue"), ["discard","pool"], [
          { kind: 'purge', rate: 4, route: ["queue","discard"], caption: legend.purge },
        ], {
          backlog: { value: t("0", "0"), tone: 'good' },
          oldest: { value: t("—", "—"), tone: 'none' },
          workers: { value: t("4 trên 4", "4 of 4"), tone: 'good' },
          lost: { value: t("4.200", "4,200"), tone: 'bad' },
        }),
    },
    {
      id: 'manual', verdict: 'ok',
      text: t("Tìm và xóa thủ công tác vụ 7731", "Manually delete job 7731"),
      explanation: t("Hàng đợi giảm nhưng mất một video. Khi tệp hỏng khác xuất hiện, người trực lại phải dò nhật ký và can thiệp.", "The backlog shrinks but one video is lost. The next corrupt upload requires someone to inspect logs and intervene again."),
      outcome: frame('manual', t("Xóa riêng một tác vụ", "Delete one job"), ["discard"], [
          { kind: 'job', rate: 2, route: ["queue","pool","done"], caption: legend.job },
          { kind: 'remove', rate: 0.25, route: ["queue","discard"], caption: legend.remove },
        ], {
          backlog: { value: t("Đang giảm", "draining"), tone: 'good' },
          oldest: { value: t("12 phút", "12 min"), tone: 'warn' },
          workers: { value: t("4 trên 4", "4 of 4"), tone: 'good' },
          lost: { value: t("1", "1"), tone: 'warn' },
        }),
    },
  ],
  takeaway: t("Sau ba lần thất bại trong mô phỏng, đưa tác vụ vào hàng đợi riêng cho thông điệp lỗi (DLQ). Theo dõi số tác vụ ở đó, điều tra nguyên nhân và chỉ gửi lại sau khi sửa lỗi.", "After three failures in this scenario, move the job to a dead-letter queue (DLQ). Monitor its depth, investigate the cause and replay only after fixing the problem."),
};
export const createModel = () => createPracticeModel(scenario);

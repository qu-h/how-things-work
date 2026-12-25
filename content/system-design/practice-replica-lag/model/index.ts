import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'an', kind: 'client', x: 82, y: 70, label: t("An", "An") },
  { id: 'others', kind: 'client', x: 82, y: 250, label: t("Người khác", "Others") },
  { id: 'leader', kind: 'database', x: 345, y: 65, label: t("Máy chính", "Leader") },
  { id: 'a', kind: 'database', x: 625, y: 145, label: t("Bản sao A", "Replica A") },
  { id: 'b', kind: 'database', x: 625, y: 260, label: t("Bản sao B", "Replica B") },
  { id: 'new', kind: 'database', x: 625, y: 145, label: t("Chính mới", "New leader") },
];
const legend = {
  save: t("Lưu tên", "Save name"),
  mine: t("An đọc", "An reads"),
  read: t("Lượt đọc khác", "Other reads"),
  copy: t("Sao chép", "Replicate"),
  ack: t("Đã áp dụng", "Applied"),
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
  id: 'practice-replica-lag', kind: 'incident',
  brief: t("An đổi tên, tải lại trang và thấy tên cũ. Hai giây sau tên mới xuất hiện. Máy chính nhận lệnh ghi, hai bản sao phục vụ đọc và đồng bộ bất đồng bộ, có lúc chậm tới hai giây.", "An changes a name and reloads the page. The old name appears, then the new one shows up two seconds later. A leader handles writes. Two asynchronous replicas serve reads and can lag by two seconds."),
  ask: t("Làm sao để An thấy tên mới ngay mà vẫn đọc nhanh cho mọi người?", "How can An see the update immediately while keeping reads fast for everyone?"),
  gauges: [
    { id: 'stale', label: t("Đọc dữ liệu cũ sau khi lưu", "Stale after a save") },
    { id: 'save', label: t("Thời gian lưu", "Time to save") },
    { id: 'leader', label: t("CPU máy chính", "Leader CPU") },
    { id: 'lost', label: t("Dữ liệu ghi bị mất", "Writes lost") },
  ],
  start: frame('start', t("Đọc quá sớm", "Early reload"), ["a"], [
      { kind: 'save', rate: 1, route: ["an","leader"], caption: legend.save },
      { kind: 'copy', rate: 0.5, route: ["leader","a"], caption: legend.copy },
      { kind: 'copy', rate: 0.5, route: ["leader","b"], caption: legend.copy },
      { kind: 'mine', rate: 1, route: ["an","a"], caption: legend.mine },
      { kind: 'read', rate: 2, route: ["others","b"], caption: legend.read },
    ], {
      stale: { value: t("Tối đa 2 giây", "up to 2 s"), tone: 'bad' },
      save: { value: t("20 ms", "20 ms"), tone: 'good' },
      leader: { value: t("30%", "30%"), tone: 'good' },
      lost: { value: t("Không", "none"), tone: 'good' },
    }),
  options: [
    {
      id: 'all', verdict: 'ok',
      text: t("Đọc mọi dữ liệu từ máy chính", "Send all reads to the leader"),
      explanation: t("Mọi người thấy tên mới nhưng CPU máy chính lên 90%. Hai bản sao không còn chia tải đọc và mỗi lần lưu mất 80 ms.", "Everyone sees the update but leader CPU hits 90%. Replicas no longer share reads and saves take 80 ms."),
      outcome: frame('all', t("Tập trung lượt đọc", "Centralized reads"), ["leader"], [
          { kind: 'save', rate: 1, route: ["an","leader"], caption: legend.save },
          { kind: 'copy', rate: 0.5, route: ["leader","a"], caption: legend.copy },
          { kind: 'copy', rate: 0.5, route: ["leader","b"], caption: legend.copy },
          { kind: 'mine', rate: 1, route: ["an","leader"], caption: legend.mine },
          { kind: 'read', rate: 3, route: ["others","leader"], caption: legend.read },
        ], {
          stale: { value: t("Không", "never"), tone: 'good' },
          save: { value: t("80 ms", "80 ms"), tone: 'warn' },
          leader: { value: t("90%", "90%"), tone: 'bad' },
          lost: { value: t("Không", "none"), tone: 'good' },
        }),
    },
    {
      id: 'sync', verdict: 'ok',
      text: t("Chỉ báo đã lưu khi cả hai bản sao áp dụng xong", "Confirm saves after both replicas apply the write"),
      explanation: t("Đọc sau xác nhận luôn thấy tên mới. Lưu mất 65 ms vì phải chờ máy chậm nhất. Nếu một bản sao ngừng hoạt động, xác nhận sẽ bị chặn.", "Reads after confirmation are fresh. Saves take 65 ms while waiting for the slowest replica. If either is down, confirmation stalls."),
      outcome: frame('sync', t("Chờ cả hai bản sao", "Wait for both replicas"), ["a","b"], [
          { kind: 'save', rate: 1, route: ["an","leader"], caption: legend.save },
          { kind: 'copy', rate: 1, route: ["leader","a"], caption: legend.copy },
          { kind: 'copy', rate: 1, route: ["leader","b"], caption: legend.copy },
          { kind: 'ack', rate: 1, route: ["a","leader"], caption: legend.ack },
          { kind: 'ack', rate: 1, route: ["b","leader"], caption: legend.ack },
          { kind: 'mine', rate: 1, route: ["an","a"], caption: legend.mine },
          { kind: 'read', rate: 2, route: ["others","b"], caption: legend.read },
        ], {
          stale: { value: t("Không", "never"), tone: 'good' },
          save: { value: t("65 ms", "65 ms"), tone: 'warn' },
          leader: { value: t("30%", "30%"), tone: 'good' },
          lost: { value: t("Không", "none"), tone: 'good' },
        }),
    },
    {
      id: 'writer', verdict: 'best',
      text: t("Chuyển riêng lượt đọc của người vừa lưu sang máy chính trong vài giây", "Route just the writer’s reads to the leader for a few seconds"),
      explanation: t("An thấy ngay tên mới, còn người khác vẫn đọc từ bản sao và có thể thấy tên cũ. Thời gian lưu giữ ở 20 ms.", "An sees the update immediately. Others can still see an older value on replicas. Saves stay at 20 ms."),
      outcome: frame('writer', t("An đọc từ máy chính", "An reads from the leader"), ["an","leader"], [
          { kind: 'save', rate: 1, route: ["an","leader"], caption: legend.save },
          { kind: 'mine', rate: 1, route: ["an","leader"], caption: legend.mine },
          { kind: 'copy', rate: 0.5, route: ["leader","a"], caption: legend.copy },
          { kind: 'copy', rate: 0.5, route: ["leader","b"], caption: legend.copy },
          { kind: 'read', rate: 1, route: ["others","a"], caption: legend.read },
          { kind: 'read', rate: 1, route: ["others","b"], caption: legend.read },
        ], {
          stale: { value: t("Người ghi thấy bản mới", "not for the writer"), tone: 'good' },
          save: { value: t("20 ms", "20 ms"), tone: 'good' },
          leader: { value: t("32%", "32%"), tone: 'good' },
          lost: { value: t("Không", "none"), tone: 'good' },
        }),
    },
    {
      id: 'promote', verdict: 'bad',
      text: t("Đưa bản sao đang trễ lên làm máy chính", "Promote a lagging replica"),
      explanation: t("Máy chính cũ vẫn hoạt động. Trong tình huống này, thay máy chính khi chưa sao chép xong làm mất các thay đổi trong hai giây cuối.", "The old leader was healthy. Switching to an incomplete copy loses the last two seconds of writes in this scenario."),
      outcome: frame('promote', t("Bản sao chưa bắt kịp", "Premature promotion"), ["new"], [
          { kind: 'save', rate: 1, route: ["an","new"], caption: legend.save },
          { kind: 'mine', rate: 1, route: ["an","new"], caption: legend.mine },
          { kind: 'copy', rate: 0.5, route: ["new","b"], caption: legend.copy },
          { kind: 'read', rate: 2, route: ["others","b"], caption: legend.read },
        ], {
          stale: { value: t("Tối đa 2 giây", "up to 2 s"), tone: 'bad' },
          save: { value: t("20 ms", "20 ms"), tone: 'good' },
          leader: { value: t("30%", "30%"), tone: 'good' },
          lost: { value: t("2 giây cuối", "the last 2 s"), tone: 'bad' },
        }),
    },
  ],
  takeaway: t("Để người dùng đọc được thay đổi vừa lưu, tạm đọc từ máy chính trong khoảng trễ dự kiến. Trong mô phỏng, CPU tăng từ 30% lên 32%. Nếu độ trễ biến động, hãy kiểm tra bản sao đã áp dụng phiên bản cần đọc trước khi chuyển về.", "Route the writer to the leader during the expected lag window. Leader CPU rises from 30% to 32% here. If lag varies, check that the replica has applied the required version before switching back."),
};
export const createModel = () => createPracticeModel(scenario);

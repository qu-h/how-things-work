import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'buyer', kind: 'client', x: 85, y: 160, label: t("Khách", "Buyer") },
  { id: 'orders', kind: 'server', x: 340, y: 160, label: t("Đơn hàng", "Orders") },
  { id: 'pay', kind: 'server', x: 610, y: 160, label: t("Thanh toán", "Payments") },
  { id: 'first', kind: 'server', x: 610, y: 80, label: t("Máy 1", "Server 1") },
  { id: 'second', kind: 'server', x: 610, y: 240, label: t("Máy 2", "Server 2") },
];
const legend = {
  order: t("Đặt hàng", "Order"),
  call: t("Gọi thanh toán", "Payment call"),
  retry: t("Thử lại", "Retry"),
  wait: t("Thử lại sau khi chờ", "Delayed retry"),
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
  id: 'practice-retry-storm', kind: 'incident',
  brief: t("Dịch vụ thanh toán chỉ chậm một phút. Một giờ sau, cả 200 luồng xử lý đơn vẫn bận. Mỗi lần gọi thất bại kéo theo tối đa ba lần thử lại ngay lập tức. Chỉ 18% đơn thành công.", "Payments slowed for one minute. An hour later all 200 order threads are still busy. Each failed call triggers up to three immediate retries. Only 18% of orders succeed."),
  ask: t("Làm sao để thanh toán phục hồi mà vẫn cứu được đơn gặp lỗi thoáng qua?", "How can Payments recover while still rescuing orders hit by transient errors?"),
  gauges: [
    { id: 'ok', label: t("Đơn thành công", "Orders succeeding") },
    { id: 'load', label: t("Tải thanh toán", "Load on Payments") },
    { id: 'threads', label: t("Luồng xử lý đơn", "Order service threads") },
  ],
  start: frame('start', t("Thử lại dồn dập", "Immediate retries"), ["pay"], [
      { kind: 'order', rate: 1.8, route: ["buyer","orders"], caption: legend.order },
      { kind: 'call', rate: 1.8, route: ["orders","pay"], caption: legend.call },
      { kind: 'retry', rate: 5.2, route: ["orders","pay"], caption: legend.retry },
    ], {
      ok: { value: t("18%", "18%"), tone: 'bad' },
      load: { value: t("4×", "4×"), tone: 'bad' },
      threads: { value: t("200 / 200 bận", "200 / 200 busy"), tone: 'bad' },
    }),
  options: [
    {
      id: 'more', verdict: 'bad',
      text: t("Tăng lên năm lần thử lại", "Allow five retries"),
      explanation: t("Một lần đầu cộng năm lần thử lại tạo tối đa sáu lần gọi. Tải lên 6×, chỉ 9% đơn thành công.", "One original plus five retries means up to six calls. Load reaches 6× and only 9% of orders succeed."),
      outcome: frame('more', t("Sáu lần gọi", "Six attempts"), ["pay"], [
          { kind: 'order', rate: 1.8, route: ["buyer","orders"], caption: legend.order },
          { kind: 'call', rate: 1.8, route: ["orders","pay"], caption: legend.call },
          { kind: 'retry', rate: 8.2, route: ["orders","pay"], caption: legend.retry },
        ], {
          ok: { value: t("9%", "9%"), tone: 'bad' },
          load: { value: t("6×", "6×"), tone: 'bad' },
          threads: { value: t("200 / 200 bận", "200 / 200 busy"), tone: 'bad' },
        }),
    },
    {
      id: 'scale', verdict: 'bad',
      text: t("Dùng gấp đôi số máy thanh toán", "Double the payment servers"),
      explanation: t("Chia đều tải 4× vẫn khiến mỗi máy chịu 2×. Cả 200 luồng vẫn chờ vì bên gọi tiếp tục thử ngay.", "Splitting 4× load leaves each server at 2×. Immediate retries keep all 200 threads occupied."),
      outcome: frame('scale', t("Chia đôi tải", "Split load"), ["first","second"], [
          { kind: 'order', rate: 1.8, route: ["buyer","orders"], caption: legend.order },
          { kind: 'call', rate: 0.9, route: ["orders","first"], caption: legend.call },
          { kind: 'call', rate: 0.9, route: ["orders","second"], caption: legend.call },
          { kind: 'retry', rate: 2.6, route: ["orders","first"], caption: legend.retry },
          { kind: 'retry', rate: 2.6, route: ["orders","second"], caption: legend.retry },
        ], {
          ok: { value: t("35%", "35%"), tone: 'bad' },
          load: { value: t("2× mỗi máy", "2× per server"), tone: 'bad' },
          threads: { value: t("200 / 200 bận", "200 / 200 busy"), tone: 'bad' },
        }),
    },
    {
      id: 'backoff', verdict: 'best',
      text: t("Tăng dần thời gian chờ, thêm độ lệch ngẫu nhiên và giới hạn số lần thử", "Increase delays, add jitter and cap attempts"),
      explanation: t("Có thể chờ 100, 200 rồi 400 ms với độ lệch ngẫu nhiên để các máy không gọi lại cùng lúc. Giới hạn cả tổng lưu lượng thử lại để dịch vụ có thời gian phục hồi.", "Use delays such as 100, 200 and 400 ms with jitter to avoid synchronized bursts. Bound total retry traffic too so Payments can recover."),
      outcome: frame('backoff', t("Giãn lần thử", "Spaced retries"), ["orders"], [
          { kind: 'order', rate: 1.8, route: ["buyer","orders"], caption: legend.order },
          { kind: 'call', rate: 1.8, route: ["orders","pay"], caption: legend.call },
          { kind: 'wait', rate: 0.3, route: ["orders","pay"], caption: legend.wait },
        ], {
          ok: { value: t("96%", "96%"), tone: 'good' },
          load: { value: t("1,2×", "1.2×"), tone: 'good' },
          threads: { value: t("45 / 200 bận", "45 / 200 busy"), tone: 'good' },
        }),
    },
    {
      id: 'off', verdict: 'ok',
      text: t("Tắt thử lại", "Disable retries"),
      explanation: t("Tải trở về 1× nhưng lỗi thoáng qua đến thẳng người mua. Có 30 luồng bận và 8% đơn thất bại.", "Load returns to 1× but transient failures reach shoppers. Only 30 threads are busy and 8% of orders fail."),
      outcome: frame('off', t("Chỉ gọi một lần", "One attempt"), ["orders"], [
          { kind: 'order', rate: 1.8, route: ["buyer","orders"], caption: legend.order },
          { kind: 'call', rate: 1.8, route: ["orders","pay"], caption: legend.call },
        ], {
          ok: { value: t("92%", "92%"), tone: 'warn' },
          load: { value: t("1×", "1×"), tone: 'good' },
          threads: { value: t("30 / 200 bận", "30 / 200 busy"), tone: 'good' },
        }),
    },
  ],
  takeaway: t("Mỗi lần thử lại làm tăng tải đúng lúc dịch vụ đang yếu. Tăng dần thời gian chờ, thêm độ lệch ngẫu nhiên và giới hạn tổng số lần thử. Trong mô phỏng, cách này giúp 96% đơn thành công so với 92% khi tắt thử lại.", "Retries add work when capacity is scarce. Increase the delay, randomize it and cap attempts. In this scenario 96% of orders succeed with that policy versus 92% with retries disabled."),
};
export const createModel = () => createPracticeModel(scenario);

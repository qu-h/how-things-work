import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'users', kind: 'client', x: 80, y: 160, label: t("Khách", "Users") },
  { id: 'router', kind: 'server', x: 285, y: 160, label: t("Điều phối", "Router") },
  { id: 'old', kind: 'server', x: 560, y: 55, label: t("v41", "v41") },
  { id: 'new', kind: 'server', x: 560, y: 160, label: t("v42", "v42") },
  { id: 'stage', kind: 'server', x: 560, y: 265, label: t("Chạy thử", "Staging") },
];

function frame(id: string, title: SceneText, flows: SceneFlow[], values: PracticeFrame['values']): PracticeFrame {
  const legend = {
    live: t("Đang phục vụ", "Live"),
    fail: t("Gặp lỗi", "Fault"),
    back: t("Quay lui", "Rollback"),
    test: t("Kiểm thử", "Test")
  };
  return {
    values,
    scene: {
      id, entities, legend, metrics: [],
      links: [["users","router"],["router","old"],["router","new"],["stage","new"]],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: [...new Set(flows.flatMap(flow => flow.route))] }],
    },
  };
}

export const scenario: ChoiceScenario = {
  id: 'practice-bad-deploy', kind: 'incident',
  brief: t("Tháng trước, thay phiên bản trên mọi máy cùng lúc khiến thanh toán ngừng 40 phút. Hôm nay v42 đã qua mọi kiểm thử, nhưng còn một lỗi chỉ xuất hiện với lưu lượng thực.", "Last month an all-at-once release took checkout down for 40 minutes. Today v42 passed every test, but a hidden fault appears only under live traffic."),
  ask: t("Bạn sẽ chuyển lưu lượng từ v41 sang v42 thế nào?", "How will you move traffic from v41 to v42?"),
  gauges: [
    { id: 'hit', label: t("Người dùng gặp phiên bản lỗi", "Users who meet the bug") },
    { id: 'undo', label: t("Thời gian quay lui", "Time to undo") },
    { id: 'cost', label: t("Chi phí phát sinh", "The price") },
  ],
  start: frame('start', t("v42 sẵn sàng", "v42 ready"), [
      { kind: 'live', route: ["users","router","old"], caption: t("v41 phục vụ khách", "v41 serves users") },
      { kind: 'test', route: ["stage","new"], caption: t("Kiểm thử đạt", "Tests pass") }
    ], {
      hit: { value: t("—", "—"), tone: 'none' },
      undo: { value: t("—", "—"), tone: 'none' },
      cost: { value: t("—", "—"), tone: 'none' }
    }),
  options: [
    {
      id: 'replace', verdict: 'bad',
      text: t("Thay v41 trên tất cả máy ngay", "Replace v41 on every server now"),
      explanation: t("Mọi bản sao đều mang cùng lỗi. Vì không còn máy chạy v41, đội vận hành phải triển khai lại bản cũ trong khoảng 40 phút.", "Every replica shares the defect. With no v41 servers left, restoring the old release takes a full deployment of about 40 minutes."),
      outcome: frame('replace', t("Mọi máy đều chạy v42", "All servers on v42"), [
        { kind: 'fail', route: ["users","router","new"], caption: t("100% sang v42", "100% to v42") }
      ], {
        hit: { value: t("Tất cả", "everyone"), tone: 'bad' },
        undo: { value: t("≈ 40 phút", "≈ 40 min"), tone: 'bad' },
        cost: { value: t("Gián đoạn dịch vụ", "an outage"), tone: 'bad' }
      }),
    },
    {
      id: 'switch', verdict: 'ok',
      text: t("Chạy song song hai bản rồi chuyển toàn bộ sang v42", "Run both versions and switch everyone to v42"),
      explanation: t("Blue-green giữ v41 sẵn sàng nên chỉ mất vài giây để chuyển lại. Tất cả người dùng vẫn tiếp xúc với v42 và cần gấp đôi số máy trong lúc chuyển.", "Blue-green keeps v41 ready for a switch back in seconds. Everyone still encounters v42 and the overlap doubles server capacity."),
      outcome: frame('switch', t("Đổi môi trường", "Switch environments"), [
        { kind: 'fail', route: ["users","router","new"], caption: t("Tất cả sang v42", "All to v42") },
        { kind: 'back', route: ["router","old"], caption: t("Chuyển lại trong vài giây", "Switch back in seconds") }
      ], {
        hit: { value: t("Tất cả trong chốc lát", "everyone, briefly"), tone: 'warn' },
        undo: { value: t("Vài giây", "seconds"), tone: 'good' },
        cost: { value: t("Gấp đôi số máy", "2× servers"), tone: 'warn' }
      }),
    },
    {
      id: 'canary', verdict: 'best',
      text: t("Thử v42 với 5% lưu lượng và tự quay lui nếu tỷ lệ lỗi tăng", "Try v42 on 5% of traffic and roll back automatically if errors rise"),
      explanation: t("Tỷ lệ lỗi trên v42 là 6%, cao hơn mức 0,1% của v41. Sau một phút, hệ thống dừng thăm dò và trả lưu lượng về v41.", "Errors reach 6% on v42 versus 0.1% on v41. After one minute the pipeline stops the canary and returns traffic to v41."),
      outcome: frame('canary', t("Dừng ở mức 5%", "Stop at 5%"), [
        { kind: 'live', route: ["users","router","old"], caption: t("95% · lỗi 0,1%", "95% · 0.1% errors") },
        { kind: 'fail', route: ["router","new"], caption: t("5% · lỗi 6%", "5% · 6% errors") },
        { kind: 'back', route: ["router","old"], caption: t("Tự quay về v41", "Auto-revert to v41") }
      ], {
        hit: { value: t("5% trong một phút", "5%, for a minute"), tone: 'good' },
        undo: { value: t("Tự động", "automatic"), tone: 'good' },
        cost: { value: t("Không tăng", "none"), tone: 'good' }
      }),
    },
    {
      id: 'delay', verdict: 'bad',
      text: t("Kiểm thử thêm một tuần rồi thay toàn bộ", "Test another week in staging before replacing all servers"),
      explanation: t("Môi trường thử thiếu dữ liệu và hành vi gây lỗi. Tuần sau toàn bộ khách vẫn gặp bản lỗi, còn các thay đổi mới khiến việc truy nguyên khó hơn.", "Staging lacks the triggering data and behaviour. Everyone encounters the bug next week and extra changes complicate diagnosis."),
      outcome: frame('delay', t("Một tuần sau", "One week later"), [
        { kind: 'test', route: ["stage","new"], caption: t("Vẫn đạt kiểm thử", "Tests still pass") },
        { kind: 'fail', route: ["users","router","new"], caption: t("Lỗi khi phát hành đại trà", "Fault on full rollout") }
      ], {
        hit: { value: t("Tất cả vào tuần sau", "everyone, next week"), tone: 'bad' },
        undo: { value: t("≈ 40 phút", "≈ 40 min"), tone: 'bad' },
        cost: { value: t("Chậm một tuần", "a week’s delay"), tone: 'warn' }
      }),
    },
  ],
  takeaway: t("Giới hạn lưu lượng thử nghiệm, so sánh với phiên bản đang chạy và đặt điều kiện tự quay lui.", "Limit initial exposure, compare with the live version and automate rollback."),
};

export const createModel = () => createPracticeModel(scenario);

import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'app', kind: 'server', x: 95, y: 160, label: t("Ứng dụng", "App") },
  { id: 'cache', kind: 'cache', x: 335, y: 45, label: t("Bộ nhớ đệm", "Cache") },
  { id: 'split', kind: 'server', x: 335, y: 195, label: t("Bộ đếm phụ", "Sub-counters") },
  { id: 'a', kind: 'database', x: 610, y: 35, label: t("A", "A") },
  { id: 'b', kind: 'database', x: 610, y: 115, label: t("B", "B") },
  { id: 'c', kind: 'database', x: 610, y: 195, label: t("C", "C") },
  { id: 'd', kind: 'database', x: 610, y: 275, label: t("D", "D") },
  { id: 'e', kind: 'database', x: 340, y: 280, label: t("E", "E") },
  { id: 'big', kind: 'database', x: 610, y: 195, label: t("C ×2", "C ×2") },
];
const legend = {
  other: t("Tải nền", "Background"),
  hot: t("Khóa nóng", "Hot key"),
  profile: t("Đọc hồ sơ", "Profile read"),
  like: t("Ghi lượt thích", "Like write"),
  move: t("Chuyển khóa", "Key migration"),
  signup: t("Đăng ký mới", "Signup"),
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
  id: 'practice-hot-shard', kind: 'incident',
  brief: t("Một ca sĩ có 50 triệu người theo dõi vừa công bố lịch diễn. Hồ sơ và lượt thích đều nằm trên phân mảnh C. Hàm hash(user_id) % 4 chia đều người dùng, nhưng C chịu tải 98% trong khi A, B và D chỉ ở 20%.", "A singer with 50 million followers announces a tour. Shard C holds the profile and likes. Routing by hash(user_id) % 4 balances user counts, yet C runs at 98% while A, B and D run at 20%."),
  ask: t("Làm sao giảm cả lượt đọc và ghi dồn vào C?", "How can you relieve both read and write pressure on C?"),
  gauges: [
    { id: 'hot', label: t("Tải cao nhất", "Busiest shard") },
    { id: 'rest', label: t("Các phân mảnh khác", "The other shards") },
    { id: 'err', label: t("Yêu cầu lỗi", "Failed requests") },
    { id: 'moved', label: t("Dữ liệu cần chuyển", "Data to move") },
  ],
  start: frame('start', t("Tải dồn vào C", "Traffic concentrates on C"), ["c"], [
      { kind: 'other', rate: 1, route: ["app","a"], caption: legend.other },
      { kind: 'other', rate: 1, route: ["app","b"], caption: legend.other },
      { kind: 'hot', rate: 5, route: ["app","c"], caption: legend.hot },
      { kind: 'other', rate: 1, route: ["app","d"], caption: legend.other },
    ], {
      hot: { value: t("98%", "98%"), tone: 'bad' },
      rest: { value: t("20%", "20%"), tone: 'good' },
      err: { value: t("1 trên 5", "1 in 5"), tone: 'bad' },
      moved: { value: t("—", "—"), tone: 'none' },
    }),
  options: [
    {
      id: 'five', verdict: 'bad',
      text: t("Thêm E và đổi sang chia dư cho 5", "Add E and switch to modulo 5"),
      explanation: t("Với hàm băm phân bố đều, khoảng 80% khóa đổi nơi lưu. Dù khóa nóng nằm ở đâu, một máy vẫn nhận toàn bộ lượt truy cập của khóa đó.", "With uniform hashing about 80% of keys move. Wherever the hot key lands, one server still handles all of its traffic."),
      outcome: frame('five', t("Đổi phép chia dư", "Change modulus"), ["c","e"], [
          { kind: 'other', rate: 1, route: ["app","a"], caption: legend.other },
          { kind: 'other', rate: 1, route: ["app","b"], caption: legend.other },
          { kind: 'hot', rate: 5, route: ["app","c"], caption: legend.hot },
          { kind: 'other', rate: 1, route: ["app","d"], caption: legend.other },
          { kind: 'move', rate: 2, route: ["app","e"], caption: legend.move },
        ], {
          hot: { value: t("98%", "98%"), tone: 'bad' },
          rest: { value: t("30%", "30%"), tone: 'warn' },
          err: { value: t("1 trên 5", "1 in 5"), tone: 'bad' },
          moved: { value: t("≈ 80% số khóa", "≈ 80% of keys"), tone: 'bad' },
        }),
    },
    {
      id: 'resize', verdict: 'ok',
      text: t("Chuyển C sang máy có công suất gấp đôi", "Double C’s capacity"),
      explanation: t("Tải còn 55% và hết lỗi trong mô phỏng. Khi mở bán vé, cùng một khóa có thể lại vượt công suất máy.", "Load falls to 55% and errors stop here. Ticket sales could overwhelm the same single key again."),
      outcome: frame('resize', t("Máy lớn hơn", "Larger machine"), ["big"], [
          { kind: 'other', rate: 1, route: ["app","a"], caption: legend.other },
          { kind: 'other', rate: 1, route: ["app","b"], caption: legend.other },
          { kind: 'hot', rate: 5, route: ["app","big"], caption: legend.hot },
          { kind: 'other', rate: 1, route: ["app","d"], caption: legend.other },
        ], {
          hot: { value: t("55%", "55%"), tone: 'warn' },
          rest: { value: t("20%", "20%"), tone: 'good' },
          err: { value: t("Không", "none"), tone: 'good' },
          moved: { value: t("1 phân mảnh", "1 shard"), tone: 'warn' },
        }),
    },
    {
      id: 'spread', verdict: 'best',
      text: t("Lưu đệm hồ sơ và chia bộ đếm lượt thích", "Cache the profile and split the like counter"),
      explanation: t("Cache trả lời các lượt đọc lặp lại. Mỗi lượt thích tăng một khóa ngẫu nhiên từ likes:42#0 đến likes:42#7. Đọc tổng phải cộng cả tám giá trị.", "The cache handles repeated views. Each like increments one random key from likes:42#0 through likes:42#7. Reading the total requires adding all eight values."),
      outcome: frame('spread', t("Chia lượt thích", "Distribute likes"), ["cache","split"], [
          { kind: 'profile', rate: 3, route: ["app","cache"], caption: legend.profile },
          { kind: 'like', rate: 4, route: ["app","split"], caption: legend.like },
          { kind: 'like', rate: 1, route: ["split","a"], caption: legend.like },
          { kind: 'like', rate: 1, route: ["split","b"], caption: legend.like },
          { kind: 'like', rate: 1, route: ["split","c"], caption: legend.like },
          { kind: 'like', rate: 1, route: ["split","d"], caption: legend.like },
        ], {
          hot: { value: t("27%", "27%"), tone: 'good' },
          rest: { value: t("25%", "25%"), tone: 'good' },
          err: { value: t("Không", "none"), tone: 'good' },
          moved: { value: t("Không", "none"), tone: 'good' },
        }),
    },
    {
      id: 'ranges', verdict: 'bad',
      text: t("Chia theo khoảng mã người dùng", "Partition by user ID ranges"),
      explanation: t("Một mã vẫn thuộc một khoảng. Phải tổ chức lại dữ liệu, còn mã tăng dần khiến lượt đăng ký dồn về khoảng cuối.", "One ID still belongs to one range. Data must be reorganized and increasing IDs concentrate signups on the last range."),
      outcome: frame('ranges', t("Chia theo khoảng", "Range partitioning"), ["c","d"], [
          { kind: 'other', rate: 1, route: ["app","a"], caption: legend.other },
          { kind: 'other', rate: 1, route: ["app","b"], caption: legend.other },
          { kind: 'hot', rate: 5, route: ["app","c"], caption: legend.hot },
          { kind: 'signup', rate: 2, route: ["app","d"], caption: legend.signup },
        ], {
          hot: { value: t("98%", "98%"), tone: 'bad' },
          rest: { value: t("Không đều", "uneven"), tone: 'warn' },
          err: { value: t("1 trên 5", "1 in 5"), tone: 'bad' },
          moved: { value: t("Toàn bộ", "everything"), tone: 'bad' },
        }),
    },
  ],
  takeaway: t("Chia đều khóa chưa chắc chia đều lưu lượng. Dùng bộ nhớ đệm (cache) cho hồ sơ, chia lượt thích thành tám bộ đếm trên nhiều phân mảnh và cộng chúng khi đọc. Trong mô phỏng, tải cao nhất còn 27%.", "Equal key counts can hide traffic skew. Cache the profile, distribute likes across eight counters on multiple shards and sum them on read. Peak load falls to 27% in this scenario."),
};
export const createModel = () => createPracticeModel(scenario);

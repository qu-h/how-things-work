import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const lookup = (id: string): SceneFlow => ({
  route: ['key', id], kind: 'lookup', caption: t('Nơi giữ khóa', 'Key owner'),
});
const four = ['a','b','c','d'];
const three = ['a','b','d'];
const base = [...four, 'key'];
const joined = [...base, 'e'];
const lost = [...three, 'key'];
const stats = (nodes: number, moved: number | null, maxShare: number | null) => ({
  nodes, moved, maxShare,
});

export const scene: SceneLesson = {
  id: 'consistent-hashing',
  entities: [
    { id: 'a', kind: 'server', label: t('A · 0°', 'A · 0°'), x: 355, y: 35 },
    { id: 'b', kind: 'server', label: t('B · 90°', 'B · 90°'), x: 615, y: 150 },
    { id: 'c', kind: 'server', label: t('C · 180°', 'C · 180°'), x: 355, y: 285 },
    { id: 'd', kind: 'server', label: t('D · 270°', 'D · 270°'), x: 95, y: 150 },
    { id: 'e', kind: 'server', label: t('E · 162°', 'E · 162°'), x: 535, y: 253 },
    { id: 'key', kind: 'key', label: t('Khóa 160°', 'Key 160°'), x: 355, y: 150 },
    { id: 'pool', kind: 'generic', label: t('Khóa', 'Keys'), x: 355, y: 150 },
    { id: 'va', kind: 'generic', label: t('Ảo A', 'Virtual A'), x: 355, y: 285 },
    { id: 'vb', kind: 'generic', label: t('Ảo B', 'Virtual B'), x: 175, y: 65 },
    { id: 'vd', kind: 'generic', label: t('Ảo D', 'Virtual D'), x: 535, y: 65 },
  ],
  links: [['a','b'], ['b','c'], ['c','d'], ['d','a'], ['b','e'], ['e','c'],
    ['key','c'], ['key','d'], ['key','e'], ['pool','e'], ['pool','a'], ['pool','b'], ['pool','c'], ['pool','d'],
    ['va','a'], ['vb','b'], ['vd','d']],
  legend: { lookup: t('Tra cứu', 'Lookup'), copy: t('Nhân bản', 'Replicate'), move: t('Đổi đích', 'Remap') },
  metrics: [
    { id: 'nodes', label: t('Máy vật lý', 'Physical servers'), direction: 'neutral' },
    { id: 'moved', label: t('Khóa đổi đích', 'Keys remapped'), unit: '%', max: 100, direction: 'lower' },
    { id: 'maxShare', label: t('Phần lớn nhất', 'Largest share'), unit: '%', max: 100, direction: 'lower' },
  ],
  steps: [
    {
      id: 'modulo', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Khi số chia thay đổi", "When the divisor changes"),
      body: [t("Với phần dư theo số máy, chỉ 4 trong 20 giá trị từ 0 đến 19 giữ cùng đích khi tăng từ bốn lên năm máy. Các góc sẽ dùng ở bước sau.", "With modulo routing, just 4 of the 20 values from 0 through 19 keep their destination when growing from four to five servers. Angles apply in the next step.")],
      changes: [t("~ Dự báo 80% khóa đổi đích", "~ Forecast 80% remapping")],
      visible: [...four,'pool'], metrics: stats(4,80,25), flows: four.map(id => ({ route: ['pool',id], kind: 'lookup', caption: t('Chia lấy dư', 'Modulo') })),
    },
    {
      id: 'ring', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Nối hai đầu miền băm", "Wrap the hash space"),
      body: [t("Quy đổi giá trị băm thành góc. Qua 359° ta trở lại 0°. Bốn máy mẫu cách nhau 90° để dễ tính.", "Represent hashes as angles. After 359° comes 0°. The four example servers sit 90° apart for easy arithmetic.")],
      changes: [t("~ Đặt máy lên vòng", "~ Place servers on a ring")],
      visible: four, metrics: stats(4,null,25), flows: [],
    },
    {
      id: 'owner', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Tìm máy kế tiếp", "Find the successor"),
      body: [t("Khóa ở 160° gặp C tại 180° đầu tiên khi đi theo chiều kim đồng hồ. Nhãn ở giữa chỉ giá trị khóa, mũi tên chỉ đích.", "From 160° the first clockwise server is C at 180°. The center label gives the key value and the arrow points to its owner.")],
      changes: [t("~ C giữ khóa 160°", "~ C owns key 160°")],
      visible: base, metrics: stats(4,null,25), flows: [lookup('c')],
    },
    {
      id: 'join', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("E chen giữa B và C", "E joins between B and C"),
      body: [t("E tại 162° nhận đoạn sau 90° đến hết 162° từ C. Đoạn dài 72° chiếm 20% vòng. Khóa 160° chuyển sang E, còn 170° vẫn ở C.", "E at 162° takes the interval after 90° through 162° from C. Its 72° span is 20% of the ring. Key 160° moves to E while 170° stays on C.")],
      changes: [t("~ Chỉ một đoạn đổi chủ", "~ One interval changes owner")],
      visible: joined, highlighted: ['e'], metrics: stats(5,20,25), flows: [lookup('e')],
    },
    {
      id: 'leave', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Nếu C biến mất", "If C disappears"),
      body: [t("Quay về bốn máy ban đầu rồi bỏ C. Toàn bộ đoạn của C chuyển sang D. D giữ từ sau 90° đến hết 270°.", "Reset to the original four servers and remove C. Its whole interval passes to D, which now owns the range after 90° through 270°.")],
      changes: [t("~ D nhận thêm một phần tư vòng", "~ D gains a quarter of the ring")],
      visible: lost, highlighted: ['d'], metrics: stats(3,25,50), flows: [lookup('d')],
    },
    {
      id: 'imbalance', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Ba máy, ba phần không đều", "Three unequal shares"),
      body: [t("D giữ nửa vòng trong khi A và B mỗi máy giữ một phần tư. Vị trí băm ngẫu nhiên cũng có thể tạo ra các đoạn lệch nhau như vậy.", "D owns half the ring while A and B own a quarter each. Random server positions can likewise produce unequal spans.")],
      changes: [t("~ Đo lại phần của D", "~ Measure D’s new share")],
      visible: lost, highlighted: ['d'], metrics: stats(3,null,50), flows: [lookup('d')],
    },
    {
      id: 'virtual', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Nhiều vị trí cho mỗi máy", "Several positions per server"),
      body: [t("Mỗi máy có thêm vị trí ảo. Cộng độ dài các đoạn thuộc cùng máy để tính phần của máy đó. Nhiều vị trí thường giúp giảm lệch.", "Each server gains virtual positions. Sum the spans assigned to each physical machine to find its share. More positions usually reduce skew.")],
      changes: [t("~ Thêm vị trí ảo", "~ Add virtual positions")],
      visible: [...three,'va','vb','vd'], metrics: stats(3,null,null), flows: three.map(id => ({ route: ['v'+id,id], kind: 'lookup', caption: t('Máy thật', 'Physical host') })),
    },
    {
      id: 'copies', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Ba máy khác nhau", "Three distinct hosts"),
      body: [t("Trở lại vòng ban đầu. Từ 160° ta gặp C, D rồi A. Lưu ba bản trên ba máy này để tránh phụ thuộc vào riêng C.", "Back on the original ring, 160° leads to C, D and then A. Store three copies on those hosts to avoid relying on C alone.")],
      changes: [t("~ Thêm hai bản sao", "~ Add two replicas")],
      visible: base, metrics: stats(4,null,25), flows: [lookup('c'), { route: ['c','d','a'], kind: 'copy', caption: t('Bản thứ hai và ba', 'Second and third copies') }],
    },
    {
      id: 'cache', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Mở rộng cụm bộ đệm", "Grow a cache cluster"),
      body: [t("Khi E tham gia, khoảng 20% khóa tìm đến nơi mới chưa có dữ liệu. Các khóa còn lại vẫn có thể trúng bộ đệm, giúp giảm số lượt đọc kho gốc.", "When E joins, about 20% of keys target a cold server. Other keys can still hit their caches, reducing origin reads.")],
      changes: [t("~ E nhận đoạn dài 72°", "~ E takes a 72° span")],
      visible: [...four,'pool','e'], metrics: stats(5,20,25), flows: [{ route: ['pool','e'], kind: 'move', caption: t('Khóa đổi đích', 'Remapped keys') }],
    },
    {
      id: 'recap', chapter: t("Băm nhất quán", "Consistent Hashing"),
      title: t("Tách định tuyến và độ bền", "Separate routing from durability"),
      body: [t("Khi thiếu C trên vòng ban đầu, ta tính được đích mới là D. Để D trả dữ liệu ngay, cần có sẵn bản sao hoặc nạp lại từ nguồn.", "With C absent from the original ring, the new destination is D. Serving data there requires a replica or a refill from the origin.")],
      changes: [t("~ D tiếp nhận khóa", "~ D takes the key")],
      visible: lost, metrics: stats(3,null,50), flows: [lookup('d')],
    },
  ],
};

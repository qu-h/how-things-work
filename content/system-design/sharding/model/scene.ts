import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const shards = ['a', 'b', 'c', 'd', 'e'];
const four = shards.slice(0, 4);
const writes = (targets: string[], hot?: string): SceneFlow[] => targets.map(id => ({
  route: ['router', id], kind: 'write', rate: id === hot ? 4 : 1,
  caption: id === hot ? t('Dồn ghi', 'Concentrated writes') : t('Ghi hàng', 'Write row'),
}));
const balanced = writes(four);
const stats = (count: number, hottest: number, uneven = false) => ({
  shards: count, hottest, size: 20 / count,
  perShard: uneven ? t('Không đều', 'Uneven') : 40000 / count,
});

export const scene: SceneLesson = {
  id: 'sharding',
  entities: [
    { id: 'router', kind: 'server', label: t('Định tuyến', 'Router'), x: 245, y: 160 },
    { id: 'cache', kind: 'cache', label: t('Bộ đệm', 'Cache'), x: 85, y: 65 },
    ...shards.map((id, i) => ({
      id, kind: 'database' as const, x: 600, y: 32 + 64 * i,
      label: t('Mảnh ' + id.toUpperCase(), 'Shard ' + id.toUpperCase()),
    })),
  ],
  links: [...shards.map(id => ['router', id] as const), ['router', 'cache']],
  legend: { write: t('Ghi', 'Write'), read: t('Đọc', 'Read') },
  metrics: [
    { id: 'shards', label: t('Số mảnh', 'Shards'), direction: 'neutral' },
    { id: 'perShard', label: t('Lượt ghi mỗi giây mỗi mảnh (xấp xỉ)', 'Approx. writes/s per shard'), direction: 'neutral' },
    { id: 'hottest', label: t('Tỷ trọng ghi lớn nhất', 'Largest write share'), unit: '%', max: 100, direction: 'lower' },
    { id: 'size', label: t('Dung lượng trung bình', 'Mean data per shard'), unit: ' TB', direction: 'neutral' },
  ],
  steps: [
    {
      id: 'single', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Giới hạn của một máy", "One machine’s limit"),
      body: [t("A giữ 20 TB và nhận 40.000 lượt ghi mỗi giây. Nhân bản toàn bộ vẫn buộc máy chính nhận mọi lệnh ghi.", "A stores 20 TB and accepts 40,000 writes per second. Full replication still sends every write through one leader.")],
      changes: [t("~ A giữ toàn bộ dữ liệu", "~ A stores every row")],
      visible: ['router','a'], metrics: stats(1,100), flows: writes(['a']),
    },
    {
      id: 'ranges', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Chia theo khoảng mã", "Split by ID range"),
      body: [t("Mỗi khoảng mã người dùng thuộc một mảnh. Khi tải đều, mỗi mảnh giữ 5 TB và xử lý một phần tư số lượt ghi.", "Each user ID range belongs to one shard. With an even split each holds 5 TB and handles a quarter of writes.")],
      changes: [t("~ Thêm ba khoảng mã", "~ Add three ID ranges")],
      added: ['b','c','d'], metrics: stats(4,25), flows: balanced,
    },
    {
      id: 'skew', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Mã mới dồn về D", "New IDs pile up on D"),
      body: [t("Mã tăng dần đưa người mới vào khoảng cuối. D nhận 78% lượt ghi dù kích thước trung bình vẫn là 5 TB.", "Increasing IDs put new users in the last range. D takes 78% of writes while mean size remains 5 TB.")],
      changes: [t("~ D thành điểm nóng", "~ D becomes a hotspot")],
      highlighted: ['d'], metrics: stats(4,78,true), flows: writes(four,'d'),
    },
    {
      id: 'hash', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Dùng phần dư", "Route by remainder"),
      body: [t("Băm mã rồi chia lấy dư cho 4. Quy ước 0 đến 3 ứng với A đến D. Giá trị băm 14 có dư 2 nên đến C.", "Hash the ID and take the remainder modulo 4. Map 0 through 3 to A through D. Hash 14 leaves 2 and goes to C.")],
      changes: [t("~ Rải các mã liên tiếp", "~ Scatter consecutive IDs")],
      metrics: stats(4,25), flows: balanced,
    },
    {
      id: 'celebrity', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Một khóa quá bận", "One busy key"),
      body: [t("Mọi lượt tăng bộ đếm của một ngôi sao cùng đến C. Băm phân tán nhiều khóa nhưng một khóa luôn có cùng đích.", "Every increment for a celebrity’s counter reaches C. Hashing spreads different keys while the same key always maps to one destination.")],
      changes: [t("~ C nhận 70% lượt ghi", "~ C receives 70% of writes")],
      highlighted: ['c'], metrics: stats(4,70,true), flows: writes(four,'c'),
    },
    {
      id: 'split', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Tách bộ đếm", "Split the counter"),
      body: [t("Lưu hồ sơ hay đọc trong bộ đệm. Với lượt thích, chia bộ đếm thành nhiều khóa con rồi cộng khi đọc tổng. Mảnh bận nhất còn 27%.", "Cache frequently viewed profiles. For likes, distribute increments across subkeys and sum them on read. The busiest shard drops to 27%.")],
      changes: [t("~ Phân tán lượt tăng", "~ Spread increments")],
      added: ['cache'], metrics: stats(4,27), flows: [...balanced, { route: ['router','cache'], kind: 'read', caption: t('Tra hồ sơ', 'Profile lookup'), bounce: true }],
    },
    {
      id: 'gather', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Xếp hạng toàn hệ thống", "Global ranking"),
      body: [t("Để tìm mười người có nhiều người theo dõi nhất, lấy mười ứng viên mỗi mảnh rồi gộp theo cùng quy tắc xếp hạng.", "To find the ten most followed users, get ten candidates per shard and merge using the same ranking rule.")],
      changes: [t("~ Hỏi cả bốn mảnh", "~ Query all four shards")],
      removed: ['cache'], metrics: stats(4,25), flows: four.map(id => ({ route: ['router',id], kind: 'read', caption: t('Lấy ứng viên', 'Get candidates'), bounce: true })),
    },
    {
      id: 'grow', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Thêm mảnh thứ năm", "Add a fifth shard"),
      body: [t("Giá trị băm 14 giờ dư 4 nên chuyển từ C sang E. Với giá trị băm đều, khoảng 80% khóa đổi đích khi đổi số chia từ 4 sang 5.", "Hash 14 now leaves 4 and moves from C to E. With uniform hashes, changing the divisor from 4 to 5 remaps about 80% of keys.")],
      changes: [t("~ Mỗi mảnh trung bình 4 TB", "~ Mean size falls to 4 TB")],
      added: ['e'], metrics: stats(5,20), flows: writes(shards),
    },
    {
      id: 'recap', chapter: t("Phân mảnh dữ liệu", "Sharding"),
      title: t("Chọn khóa theo truy vấn", "Choose a key around queries"),
      body: [t("Trở lại bốn mảnh cân bằng. Tra một hồ sơ theo mã chỉ cần hỏi một mảnh, còn xếp hạng cần cả bốn.", "Return to four balanced shards. A lookup by user ID needs one shard while a ranking needs all four.")],
      changes: [t("~ Trở lại ví dụ bốn mảnh", "~ Restore the four-shard example")],
      removed: ['e'], metrics: stats(4,25), flows: [{ route: ['router','c'], kind: 'read', caption: t('Giá trị băm 14', 'Hash 14'), bounce: true }],
    },
  ],
};

import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const setup = t('Yêu cầu', 'Requirements');
const read = t('Đọc bảng tin', 'Reading');
const write = t('Phân phối', 'Distribution');
const scale = t('Vận hành', 'Operations');
const open: SceneFlow = { route: ['reader', 'api'], kind: 'read', caption: t('Mở bảng tin', 'Open feed') };
const pull: SceneFlow = { route: ['api', 'posts'], kind: 'read', bounce: true, caption: t('Lấy bài theo tác giả', 'Fetch by author') };
const post: SceneFlow = { route: ['author', 'api', 'posts'], kind: 'write', caption: t('Lưu bài gốc', 'Save original') };
const push: SceneFlow = { route: ['api', 'jobs', 'feed'], kind: 'write', caption: t('Cập nhật danh sách', 'Update lists') };
const list: SceneFlow = { route: ['api', 'feed'], kind: 'read', bounce: true, caption: t('Đọc danh sách', 'Read list') };
const batch = { ...pull, caption: t('Nạp nội dung theo lô', 'Load bodies in one batch') };
const star = { ...pull, caption: t('Gộp bài từ tài khoản lớn', 'Merge high-profile timelines') };
const hybrid = [open, list, star, batch];
const active = { ...push, caption: t('Chỉ ghi cho người đang hoạt động', 'Write only for active followers') };
const instant = t('Ngay', 'Immediate');
const delay = t('Khoảng 2 giây', 'About 2 s');
const bulk = t('1 danh sách + 1 lô', '1 list + 1 batch');
const average = t('Trung bình 200', '200 on average');
const warm = { feedMs: 60, readWork: t('1 danh sách và vài nguồn', '1 list and a few sources'), fanout: t('Khoảng 70', 'About 70'), postDelay: delay };
const unknown = { feedMs: null, readWork: null, fanout: null, postDelay: null };

export const scene: SceneLesson = {
  id: 'design-news-feed',
  entities: [
    { id: 'reader', kind: 'client', label: t('Người đọc', 'Reader'), x: 90, y: 65 },
    { id: 'author', kind: 'client', label: t('Tác giả', 'Author'), x: 90, y: 255 },
    { id: 'api', kind: 'server', label: t('Bảng tin', 'Feed API'), x: 335, y: 110 },
    { id: 'posts', kind: 'database', label: t('Dữ liệu gốc', 'Source data'), x: 610, y: 55 },
    { id: 'jobs', kind: 'queue', label: t('Hàng đợi', 'Job queue'), x: 335, y: 260 },
    { id: 'feed', kind: 'cache', label: t('Danh sách', 'Feed lists'), x: 610, y: 240 },
  ],
  links: [['reader','api'], ['author','api'], ['api','posts'], ['api','jobs'], ['jobs','feed'], ['api','feed']],
  legend: { read: t('Đọc', 'Read'), write: t('Ghi', 'Write') },
  metrics: [
    { id: 'feedMs', label: t('Mở bảng tin', 'Feed load'), direction: 'lower', unit: 'ms', max: 1400 },
    { id: 'readWork', label: t('Nguồn cần đọc', 'Read work'), direction: 'lower' },
    { id: 'fanout', label: t('Danh sách ghi mỗi bài', 'Lists written per post'), direction: 'lower' },
    { id: 'postDelay', label: t('Độ trễ xuất hiện', 'Visibility delay'), direction: 'lower' },
  ],
  steps: [
    {
      id: "goal", chapter: setup, title: t("Hai chiếc đồng hồ", "Two clocks"),
      body: [t("An muốn mở bảng tin trong dưới 200 ms. Bài mới của Mai có thể đến muộn vài giây nếu danh sách cuối cùng vẫn cập nhật.", "An wants the feed to open in under 200 ms. Mai’s new post can take a few seconds to appear as long as the lists eventually catch up.")],
      changes: [t("~ Tách độ trễ đọc và đăng", "~ Separate load and visibility delays")],
      visible: ['reader','api'], flows: [open], metrics: unknown,
    },
    {
      id: "traffic", chapter: setup, title: t("Đếm lượt mở", "Count opens"),
      body: [t("200 triệu người mở bảng tin 10 lần mỗi ngày tạo ra 2 tỷ lượt đọc. Với 50 triệu bài mới, cứ một bài đăng lại có 40 lượt đọc.", "200 million people opening the feed ten times daily generate two billion reads. With 50 million new posts, that is 40 reads per post.")],
      changes: [t("~ Đọc nhiều gấp 40 lần ghi", "~ Reads outnumber writes 40 to 1")],
      added: ['author','posts'], flows: [{ ...open, rate: 3 }, post], metrics: unknown,
    },
    {
      id: "pull", chapter: read, title: t("Ghép khi mở", "Merge at open"),
      body: [t("Tra danh sách theo dõi của An, lấy bài gần nhất từ 200 tác giả rồi chọn 20 bài mới nhất. Mai chỉ cần lưu bài một lần.", "Look up An’s follows, fetch recent posts from 200 authors and select the newest 20. Mai writes her post once.")],
      changes: [t("~ Tra 200 tác giả", "~ Consult 200 authors")],
      flows: [open,pull], metrics: { feedMs: 600, readWork: 200, fanout: 0, postDelay: instant },
    },
    {
      id: "tail", chapter: read, title: t("Chờ nguồn chậm nhất", "Waiting for the slowest source"),
      body: [t("Ở 23.000 lượt mở mỗi giây, hệ thống tra khoảng 4,6 triệu nguồn mỗi giây. Khi tải cao, một phân vùng chậm cũng đủ kéo dài cả lượt đọc.", "At 23,000 opens per second the system performs about 4.6 million lookups per second. Under load a single slow partition can delay the entire merge.")],
      changes: [t("~ Thời gian tăng lên 1.400 ms", "~ Load time rises to 1,400 ms")],
      flows: [open,{ ...pull, rate: 4 }], highlighted: ['posts'], metrics: { feedMs: 1400, readWork: 200, fanout: 0, postDelay: instant },
    },
    {
      id: "push", chapter: write, title: t("Chuẩn bị trước", "Prepare ahead"),
      body: [t("Sau khi lưu bài, dịch vụ xếp việc vào hàng đợi. Tiến trình nền cập nhật từng danh sách nên An chỉ đọc một lần nhưng có thể chờ hai giây để thấy bài.", "After saving a post the service queues a job. A worker updates each list, so An reads once but may wait two seconds for the post to appear.")],
      changes: [t("~ Thêm hàng đợi và danh sách", "~ Add a queue and lists")],
      added: ['jobs','feed'], flows: [post,push,open,list], metrics: { feedMs: 40, readWork: 1, fanout: average, postDelay: delay },
    },
    {
      id: "ids", chapter: write, title: t("Chỉ giữ mã bài", "Keep only post IDs"),
      body: [t("Mỗi danh sách giữ khoảng 800 mã mới nhất. Dịch vụ nạp nội dung theo lô và bỏ qua mã đã xóa, nên Mai chỉ sửa một bản gốc.", "Each list keeps roughly 800 recent IDs. The service loads bodies in a batch and skips deleted IDs, so Mai edits one original.")],
      changes: [t("~ Thêm lượt nạp theo lô", "~ Add a batch fetch")],
      flows: [open,list,batch], metrics: { feedMs: 40, readWork: bulk, fanout: average, postDelay: delay },
    },
    {
      id: "star", chapter: write, title: t("Một bài, 50 triệu lượt ghi", "One post, 50 million writes"),
      body: [t("Một ca sĩ có 50 triệu người theo dõi. Với 100.000 lượt ghi mỗi giây, riêng bài này chiếm 500 giây và có thể làm các bài sau phải chờ.", "A singer has 50 million followers. At 100,000 writes per second this post alone consumes 500 seconds and can stall later jobs.")],
      changes: [t("~ Hàng đợi bị dồn việc", "~ Jobs accumulate")],
      callout: { kind: "insight", text: t("Danh sách cũ vẫn đọc nhanh trong lúc chờ cập nhật.", "An old list can still load quickly while updates wait.") },
      flows: [post,{ ...push, rate: 4 }], highlighted: ['jobs'], metrics: { feedMs: 40, readWork: bulk, fanout: 50000000, postDelay: t('Hơn 8 phút','Over 8 min') },
    },
    {
      id: "hybrid", chapter: scale, title: t("Ghép thêm khi đọc", "Merge extra sources on read"),
      body: [t("Nếu tác giả vượt 100.000 người theo dõi, bỏ qua bước ghi danh sách. Khi An mở bảng tin, ghép bài của vài tài khoản lớn vào danh sách có sẵn.", "Above 100,000 followers, skip list writes for that author. When An opens the feed, merge a few large accounts’ recent posts into the prepared list.")],
      changes: [t("~ Tăng nhẹ chi phí đọc", "~ Spend a little more on reads")],
      flows: [...hybrid,push], metrics: { ...warm, fanout: t('Thường 200, lớn 0','Regular 200, large 0') },
    },
    {
      id: "active", chapter: scale, title: t("Ai còn đọc?", "Who still reads?"),
      body: [t("Chỉ cập nhật cho người dùng hoạt động trong 30 ngày qua. Nếu còn khoảng một phần ba trong 200 người, mỗi bài chỉ cần khoảng 70 lượt ghi.", "Update only followers active in the past 30 days. If roughly a third of 200 remain, each post needs about 70 writes.")],
      changes: [t("~ Dựng lại khi người đọc quay về", "~ Rebuild on return")],
      flows: [post,active], metrics: warm,
    },
    {
      id: "cursor", chapter: scale, title: t("Tiếp sau bài 9017", "Continue after post 9017"),
      body: [t("Ba bài mới chen vào đầu danh sách khiến thao tác bỏ qua 20 bài lặp lại ba bài cũ. Dùng thời điểm và mã của bài 9017 làm mốc để lấy 20 bài cũ hơn.", "Three new posts at the top make skipping 20 repeat three entries. Use the timestamp and ID of post 9017 as a boundary to fetch 20 older posts.")],
      changes: [t("~ Cố định mốc cuộn", "~ Anchor scrolling")],
      flows: [{ ...open, caption: t('Sau bài 9017','After post 9017') },list,star,batch], metrics: warm,
    },
    {
      id: "rebuild", chapter: scale, title: t("Mất danh sách", "Lists disappear"),
      body: [t("Khi bộ nhớ đệm trống, dựng lại từ quan hệ theo dõi và bài gốc theo yêu cầu. Giới hạn số lượt dựng đồng thời và tạm trả ít bài hơn để tránh quá tải.", "With an empty cache, rebuild on demand from follows and original posts. Limit concurrent rebuilds and temporarily return fewer posts to avoid overload.")],
      changes: [t("~ Tra lại 200 tác giả", "~ Revisit 200 authors")],
      flows: [open,pull,{ ...list, kind: 'write', bounce: false, caption: t('Lưu lại danh sách','Refill list') }], highlighted: ['posts'], metrics: { ...warm, feedMs: 350, readWork: 200 },
    },
    {
      id: "recap", chapter: scale, title: t("Bảng tin đã sẵn sàng", "The warm feed"),
      body: [t("Danh sách hoạt động lại. An đọc các mã đã chuẩn bị, ghép bài từ tài khoản lớn và nạp nội dung. Nếu cần xếp hạng, có thể chấm điểm sau khi gom ứng viên.", "Lists are warm again. An reads prepared IDs, merges large accounts and loads bodies. A ranked feed could score candidates after gathering them.")],
      changes: [t("~ Trở về 60 ms", "~ Back to 60 ms")],
      flows: [post,active,...hybrid], metrics: warm,
    },
  ],
};

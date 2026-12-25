import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const setup = t('Điểm yếu', 'Exposure');
const recovery = t('Khôi phục', 'Recovery');
const rollout = t('Triển khai', 'Deployment');
const a: SceneFlow = { kind: 'serve', route: ['user', 'frontA', 'appA', 'dbA'], caption: t('Nhánh chính', 'Primary path') };
const b: SceneFlow = { kind: 'serve', route: ['user', 'frontB', 'appB', 'dbB'], caption: t('B nhận tải', 'B takes traffic') };
const copy: SceneFlow = { kind: 'sync', route: ['dbA', 'dbB'], caption: t('Sao chép bản ghi', 'Replicate writes') };
const pair = [a, copy];
const single = { avail: 99.7, downtime: 1577, spofs: 3, survives: t('Không', 'None') };
const spare = { avail: 99.95, downtime: 263, spofs: 0, survives: t('Một máy', 'One machine') };
const zones = { avail: 99.99, downtime: 53, spofs: 0, survives: t('Một vùng', 'One zone') };

export const scene: SceneLesson = {
  id: 'redundancy',
  entities: [
    { id: 'user', kind: 'client', label: t('Khách', 'Client'), x: 80, y: 160 },
    { id: 'frontA', kind: 'server', label: t('Cân tải A', 'Balancer A'), x: 260, y: 70 },
    { id: 'frontB', kind: 'server', label: t('Cân tải B', 'Balancer B'), x: 260, y: 250 },
    { id: 'appA', kind: 'server', label: t('Ứng dụng A', 'App A'), x: 440, y: 70 },
    { id: 'appB', kind: 'server', label: t('Ứng dụng B', 'App B'), x: 440, y: 250 },
    { id: 'dbA', kind: 'database', label: t('Dữ liệu A', 'Data A'), x: 620, y: 70 },
    { id: 'dbB', kind: 'database', label: t('Dữ liệu B', 'Data B'), x: 620, y: 250 },
  ],
  links: [['user', 'frontA'], ['frontA', 'appA'], ['appA', 'dbA'], ['user', 'frontB'],
    ['frontB', 'appB'], ['appB', 'dbB'], ['dbA', 'dbB'], ['frontA', 'appB'], ['appB', 'dbA']],
  legend: { serve: t('Phục vụ', 'Serve'), sync: t('Sao chép', 'Replication'), trial: t('Thử nghiệm', 'Trial') },
  metrics: [
    { id: 'avail', label: t('Mức sẵn sàng dự tính', 'Assumed availability'), unit: '%', direction: 'higher', max: 100 },
    { id: 'downtime', label: t('Phút/năm hoặc sự cố riêng', 'Minutes/year or separate incident'), direction: 'lower' },
    { id: 'spofs', label: t('Điểm lỗi đơn hạ tầng', 'Infrastructure SPOFs'), direction: 'lower' },
    { id: 'survives', label: t('Chịu được mất', 'Tolerates loss of'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'chain', chapter: setup, visible: a.route, metrics: single, flows: [a],
      title: t("Ba mắt xích", "Three required links"),
      body: [t("Mỗi tầng sẵn sàng 99,9%. Nếu độc lập, cả chuỗi cùng hoạt động khoảng 99,7% thời gian.", "Each tier is up 99.9% of the time. With independent failures all three are up together about 99.7% of the time.")],
      changes: [t("~ Một đường duy nhất", "~ One path")],
    },
    {
      id: 'break', chapter: setup, highlighted: ['dbA'], metrics: single, flows: [],
      title: t("Đĩa hỏng", "Disk failure"),
      body: [t("Máy chủ vẫn chạy nhưng không đọc được đơn hàng. Chỉ một cơ sở dữ liệu hỏng đã chặn cả yêu cầu.", "The app still runs but cannot read orders. Losing the only database stops the entire request.")],
      changes: [t("~ Mất đường đọc", "~ Read path interrupted")],
    },
    {
      id: 'spares', chapter: setup, added: ['frontB', 'appB', 'dbB'], metrics: spare, flows: pair,
      title: t("Thêm nhánh B", "Add branch B"),
      body: [t("Bộ cân tải B chờ tiếp quản. Hai máy ứng dụng có thể chia tải. Dữ liệu ghi ở A được chuyển sang B.", "Balancer B stands by. Both apps can share work. Writes on A travel to B.")],
      changes: [t("~ Thêm ba máy", "~ Three machines added")],
    },
    {
      id: 'power', chapter: setup, metrics: { ...spare, downtime: t('+6 giờ', '+6 hours'), spofs: 1 }, flows: [],
      title: t("Chung nguồn điện", "Shared power"),
      body: [t("Cả hai nhánh nằm cùng tòa nhà. Mất điện sáu giờ làm cả hai ngừng dù từng máy đều có bản dự phòng.", "Both branches occupy one building. A six-hour power cut stops both despite every machine having a spare.")],
      changes: [t("~ Một điểm lỗi chung", "~ One shared failure point")],
    },
    {
      id: 'zones', chapter: recovery, metrics: zones, flows: pair,
      title: t("Tách vùng sẵn sàng", "Separate availability zones"),
      body: [t("A và B nay có nguồn điện riêng. Liên kết giữa hai vùng vẫn chuyển bản ghi sang B.", "A and B now have separate power supplies. The cross-zone link still carries writes to B.")],
      changes: [t("~ Tách nguồn điện", "~ Independent power")],
    },
    {
      id: 'switch', chapter: recovery, metrics: zones, removed: ['frontA', 'appA', 'dbA'], flows: [b],
      title: t("B tiếp quản", "B takes over"),
      body: [t("Kiểm tra phát hiện A mất kết nối. Sau khi cô lập A, hệ thống cho B nhận ghi và chuyển khách sang B.", "Health checks detect loss of A. After isolating A, the system promotes B for writes and redirects clients.")],
      changes: [t("~ B gánh toàn bộ tải", "~ B handles all traffic")],
    },
    {
      id: 'targets', chapter: recovery, metrics: zones, highlighted: ['dbB'], flows: [b],
      title: t("Hai mục tiêu khôi phục", "Two recovery objectives"),
      body: [t("Dịch vụ trở lại sau 45 giây nhưng bản sao thiếu 3 giây ghi cuối. Hãy đối chiếu riêng với hai mục tiêu.", "Service returns after 45 seconds but the replica lacks the last 3 seconds of writes. Compare each result with its own target.")],
      changes: [t("~ Kiểm tra bản ghi cuối", "~ Check the last write")],
    },
    {
      id: 'drill', chapter: recovery, visible: ['user','frontA','frontB','appB','dbA','dbB'], metrics: zones, flows: [{ ...a, route: ['user','frontA','appB','dbA'], caption: t('Đi vòng qua B', 'Detour via B') }, copy],
      title: t("Diễn tập một lỗi", "Rehearse one fault"),
      body: [t("Sau khi khôi phục A, nhóm giả lập mất riêng máy ứng dụng A. B xử lý thay mà không cần đổi nơi ghi.", "After restoring A, the team simulates losing just app A. App B takes over without moving the writer.")],
      changes: [t("~ Bỏ qua ứng dụng A", "~ Bypass app A")],
    },
    {
      id: 'release', chapter: rollout, added: ['appA'], highlighted: ['appA','appB'], metrics: { ...zones, downtime: t('+40 phút', '+40 minutes') }, flows: [],
      title: t("Cùng một lỗi phần mềm", "One shared software defect"),
      body: [t("Cả hai máy chạy bản mới và cùng gặp lỗi khi đọc đơn hàng. Sự cố kéo dài 40 phút dù điện vẫn ổn.", "Both apps run the new release and crash on the same order lookup. Power stays on throughout the 40-minute outage.")],
      changes: [t("~ Cả hai ứng dụng dừng", "~ Both apps stop")],
    },
    {
      id: 'canary', chapter: rollout, metrics: zones, flows: [a, { kind: 'trial', route: ['frontA','appB','dbA'], caption: t('1% thử bản mới', '1% on trial release') }, copy],
      title: t("Thử trên 1% yêu cầu", "Test on 1% of requests"),
      body: [t("Giữ bản ổn định ở A. So sánh lỗi và độ trễ của nhóm thử ở B trước khi tăng tỷ lệ hoặc quay lui.", "Keep the stable version on A. Compare errors and latency for the B trial before expanding or rolling back.")],
      changes: [t("~ Giới hạn phạm vi lỗi", "~ Limit exposure")],
    },
    {
      id: 'regions', chapter: recovery, metrics: { ...zones, avail: 99.995, downtime: 26, survives: t('Một khu vực', 'One region') }, flows: pair,
      title: t("Xa hơn một vùng", "Beyond a zone"),
      body: [t("Mỗi nhánh nay đại diện một khu vực địa lý. Đường truyền dài có thể tăng độ trễ sao chép và chi phí.", "Each branch now represents a geographic region. Longer links can increase replication lag and cost.")],
      changes: [t("~ Sao chép liên khu vực", "~ Cross-region replication")],
    },
    {
      id: 'recap', chapter: recovery, metrics: zones, flows: pair,
      title: t("Chọn phạm vi bảo vệ", "Choose the failure boundary"),
      body: [t("Quay lại hai vùng trong một khu vực. Hãy diễn tập chuyển đổi và triển khai từng phần để kiểm soát cả lỗi máy lẫn lỗi bản mới.", "Return to two zones in one region. Rehearse failover and stage releases to cover machine faults and release defects.")],
      changes: [t("~ Trở về hai vùng", "~ Back to two zones")],
    },
  ],
};

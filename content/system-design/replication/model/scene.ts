import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const read = (target: string): SceneFlow => ({
  route: ['app', target], kind: 'read', bounce: true, caption: t('Xem hồ sơ', 'View profile'),
});
const write = (target: string): SceneFlow => ({
  route: ['app', target], kind: 'write', caption: t('Đổi tên', 'Rename'),
});
const copy = (from: string, to: string): SceneFlow => ({
  route: [from, to], kind: 'copy', caption: t('Gửi nhật ký', 'Ship log'),
});
const stream = [write('a'), copy('a', 'b'), copy('a', 'c')];
const split = [...stream, read('b'), read('c')];
const promoted = [write('b'), copy('b', 'c'), copy('b', 'd'), read('c')];
const stats = (dbLoad: number, reads: number, lag: number | null, ok = true) => ({
  dbLoad, reads, lag, writes: ok ? t('Thành công', 'OK') : t('Thất bại', 'Failing'),
});

export const scene: SceneLesson = {
  id: 'replication',
  entities: [
    { id: 'app', kind: 'server', label: t('Ứng dụng', 'App'), x: 90, y: 160 },
    { id: 'a', kind: 'database', label: t('Máy chính A', 'Leader A'), x: 350, y: 55 },
    { id: 'b', kind: 'database', label: t('Máy B', 'Server B'), x: 610, y: 160 },
    { id: 'c', kind: 'database', label: t('Máy C', 'Server C'), x: 350, y: 265 },
    { id: 'd', kind: 'database', label: t('Máy D', 'Server D'), x: 350, y: 55 },
  ],
  links: [['app','a'], ['app','b'], ['app','c'], ['app','d'], ['a','b'], ['a','c'], ['b','c'], ['b','d']],
  legend: { read: t('Đọc', 'Read'), write: t('Ghi', 'Write'), copy: t('Sao chép', 'Replicate') },
  metrics: [
    { id: 'dbLoad', label: t('Tải máy chính', 'Leader load'), unit: '%', max: 100, direction: 'lower' },
    { id: 'reads', label: t('Năng lực đọc', 'Read capacity'), unit: '×', direction: 'higher' },
    { id: 'lag', label: t('Độ trễ sao chép', 'Replication lag'), unit: ' s', direction: 'lower' },
    { id: 'writes', label: t('Lệnh ghi', 'Writes'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'single', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Một máy gánh mọi yêu cầu", "One busy machine"),
      body: [t("Máy A bận 90% thời gian. Khi A dừng, cả đọc lẫn ghi đều dừng.", "A is busy 90% of the time. Losing A interrupts both reads and writes.")],
      changes: [t("~ Mọi yêu cầu đến A", "~ All traffic goes to A")],
      visible: ['app','a'], metrics: stats(90,1,null), flows: [read('a'), write('a')],
    },
    {
      id: 'copies', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Theo dấu nhật ký", "Follow the log"),
      body: [t("B và C áp dụng lần lượt các thay đổi từ A. Ứng dụng vẫn đọc ở A nên tải chưa giảm.", "B and C replay changes from A in order. The app still reads from A, so its load stays high.")],
      changes: [t("~ Thêm B và C", "~ Add B and C")],
      added: ['b','c'], metrics: stats(90,1,0), flows: [...stream, read('a')],
    },
    {
      id: 'route', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Chuyển lượt đọc", "Redirect reads"),
      body: [t("B và C trả hồ sơ. Chỉ A nhận lệnh đổi tên, nên tải A còn 30% trong ví dụ.", "B and C serve profiles. Only A accepts renames, leaving A at 30% load in this example.")],
      changes: [t("~ Tách đường đọc và ghi", "~ Separate reads and writes")],
      metrics: stats(30,2,0), flows: split,
    },
    {
      id: 'lag', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Tên cũ xuất hiện lại", "The old name returns"),
      body: [t("A xác nhận trước khi B áp dụng thay đổi. Đọc ở B sau một giây vẫn có thể thấy tên cũ nếu B chậm hai giây.", "A acknowledges before B applies the update. A read one second later can still return the old name if B trails by two seconds.")],
      changes: [t("~ Bản sao chậm hai giây", "~ Copies trail by two seconds")],
      highlighted: ['b'], metrics: stats(30,2,2), flows: split,
    },
    {
      id: 'own', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Đọc lại trên A", "Read back from A"),
      body: [t("Tạm chuyển người vừa sửa về A. Người khác vẫn đọc ở C. Chờ bản sao xác nhận đồng bộ là lựa chọn khác có thể làm ghi lâu hơn.", "Temporarily route the editor to A. Other readers still use C. Waiting for synchronous confirmation can instead increase write latency.")],
      changes: [t("~ Người sửa đọc từ A", "~ Editor reads from A")],
      metrics: stats(32,2,2), flows: [...stream, read('a'), read('c')],
    },
    {
      id: 'outage', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Máy chính dừng", "Leader outage"),
      body: [t("B và C còn phục vụ hồ sơ nhưng chưa được phép ghi. Tải bằng không ở đây báo mất máy chính.", "B and C still serve profiles but neither can accept writes yet. Zero load here signals a missing leader.")],
      changes: [t("~ A ngừng hoạt động", "~ A goes offline")],
      removed: ['a'], metrics: stats(0,2,null,false), flows: [read('b'), read('c')],
    },
    {
      id: 'promote', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("B nhận vai trò chính", "B takes over"),
      body: [t("Sau khi cô lập A, chọn B vì có nhật ký mới nhất. B cấp dữ liệu cho C và D. Ghi chưa kịp sao chép có thể mất.", "After isolating A, promote B with the latest log. B feeds C and D. Unreplicated writes may be lost.")],
      changes: [t("~ B nhận ghi, D dự phòng", "~ B accepts writes and D joins")],
      added: ['d'], highlighted: ['b'], metrics: stats(30,2,0), flows: promoted,
    },
    {
      id: 'report', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Báo cáo kéo dài 20 phút", "A 20-minute report"),
      body: [t("Quét nhiều năm đơn hàng có thể khiến C chậm áp dụng nhật ký. Tách báo cáo sang D để C tiếp tục phục vụ ứng dụng.", "Scanning years of orders can delay replay on C. Isolate reporting on D so C can serve the app.")],
      changes: [t("~ D chuyên chạy báo cáo", "~ D handles reporting")],
      highlighted: ['d'], metrics: stats(30,2,0), flows: [...promoted, { route: ['app','d'], kind: 'read', caption: t('Báo cáo', 'Report'), rate: 0.3, bounce: true }],
    },
    {
      id: 'mistake', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Sai sót cũng được sao chép", "Mistakes replicate too"),
      body: [t("Một lần cập nhật nhầm xóa địa chỉ thư của mọi người. C và D cũng áp dụng lệnh đó. Cần bản sao lưu từ trước sự cố.", "An accidental update clears everyone’s email. C and D replay it too. Recovery needs a backup from before the error.")],
      changes: [t("~ Lỗi lan đến cả hai bản sao", "~ Both copies receive the error")],
      metrics: stats(30,2,0), flows: [{ ...write('b'), caption: t('Cập nhật nhầm', 'Accidental update') }, ...promoted.slice(1,3)],
    },
    {
      id: 'modes', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Ai được nhận ghi?", "Who accepts writes?"),
      body: [t("Sơ đồ giữ một máy chính. Nhiều máy chính cho phép ghi gần từng vùng nhưng cần xử lý xung đột. Hệ không máy chính có thể chờ đủ số bản sao phản hồi.", "The diagram keeps one leader. Regional leaders allow local writes but require conflict handling. Leaderless designs can wait for a quorum of replicas.")],
      changes: [t("~ Đối chiếu ba cách ghi", "~ Compare three write policies")],
      highlighted: ['b'], metrics: stats(30,2,0), flows: promoted,
    },
    {
      id: 'recap', chapter: t("Nhân bản dữ liệu", "Replication"),
      title: t("Kiểm tra đường phục hồi", "Check the recovery path"),
      body: [t("B ghi, C đọc và D dự phòng. Chuyển vai trò giúp vượt qua lỗi máy. Khôi phục dữ liệu cũ cần lịch sử riêng.", "B writes, C serves reads and D stands by. Failover handles machine loss. Recovering earlier data requires separate history.")],
      changes: [t("~ Ổn định sau chuyển đổi", "~ Stable after failover")],
      metrics: stats(30,2,0), flows: promoted,
    },
  ],
};

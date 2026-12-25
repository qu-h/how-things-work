import type { SceneFlow, SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const groups = ['test', 'staff', 'critical'];
const fleet = ['vendor', ...groups];
const incident = t('Sự cố', 'Incident');
const prevention = t('Phòng ngừa', 'Prevention');
const broad = t('Phát hành rộng', 'Broad release');
const impact = { affected: t('Khoảng 8,5 triệu máy', 'About 8.5 million devices'), rollout: broad };
const unknown = { affected: t('Máy gặp lỗi', 'Crashes reported'), rollout: broad };
const zero = t('0 máy', '0 devices');
const first = t('Đợt 1 · 1.000 máy', 'Ring 1 · 1,000 devices');
const send = (targets: string[], faulty = false): SceneFlow[] =>
  targets.map(target => ({
    route: ['vendor', target],
    kind: faulty ? 'badupdate' : 'update',
    caption: faulty ? t('Tệp 291 bị lỗi', 'Faulty file 291') : t('Nội dung phát hiện', 'Detection content'),
  }));

export const scene: SceneLesson = {
  id: 'one-bad-update',
  entities: [
    { id: 'vendor', kind: 'server', label: t('CrowdStrike', 'CrowdStrike'), x: 120, y: 160 },
    { id: 'test', kind: 'client', label: t('Máy thử', 'Test PCs'), x: 580, y: 55 },
    { id: 'staff', kind: 'client', label: t('Văn phòng', 'Office PCs'), x: 580, y: 160 },
    { id: 'critical', kind: 'client', label: t('Điều phối', 'Dispatch'), x: 580, y: 265 },
    { id: 'template', kind: 'generic', label: t('Mẫu 21 ô', '21 fields'), x: 120, y: 160 },
    { id: 'data', kind: 'generic', label: t('20 giá trị', '20 values'), x: 360, y: 160 },
    { id: 'kernel', kind: 'generic', label: t('Nhân Windows', 'Windows kernel'), x: 600, y: 160 },
    { id: 'config', kind: 'generic', label: t('Cấu hình', 'Config'), x: 120, y: 160 },
    { id: 'cdn', kind: 'server', label: t('Fastly', 'Fastly'), x: 360, y: 160 },
    { id: 'sites', kind: 'client', label: t('Trang web', 'Websites'), x: 600, y: 160 },
  ],
  links: [['vendor', 'test'], ['vendor', 'staff'], ['vendor', 'critical'],
    ['template', 'data'], ['data', 'kernel'], ['config', 'cdn'], ['cdn', 'sites']],
  legend: { update: t('Cập nhật', 'Update'), badupdate: t('Tệp lỗi', 'Faulty update'), fault: t('Tác động', 'Impact') },
  metrics: [
    { id: 'affected', label: t('Phạm vi ảnh hưởng', 'Affected scope'), direction: 'neutral' },
    { id: 'rollout', label: t('Phân phối', 'Rollout'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'sensor', chapter: t('Bối cảnh', 'Setup'), title: t('Bộ cảm biến trên máy', 'A sensor on each device'),
      body: [t('Falcon dùng trình điều khiển trong nhân Windows để quan sát hoạt động hệ thống. Các máy thường xuyên nhận quy tắc phát hiện mới.',
        'Falcon uses a Windows kernel driver to observe system activity. Devices frequently receive fresh detection rules.')],
      changes: [t('+ Ba nhóm máy cùng nhận dữ liệu', '+ Three groups share a feed')],
      visible: fleet, flows: send(groups), metrics: { affected: zero, rollout: broad },
    },
    {
      id: 'release', chapter: incident, title: t('78 phút phát hành', 'A 78-minute release window'),
      body: [t('Ngày 19/7/2024, CrowdStrike phát hành Channel File 291 lúc 04:09 UTC và sửa lúc 05:27 UTC. Máy Windows bị ảnh hưởng có thể liên tục khởi động lại.',
        'On 19 July 2024 CrowdStrike released Channel File 291 at 04:09 UTC and corrected it at 05:27 UTC. Affected Windows devices could enter a boot loop.')],
      changes: [t('~ Cả ba nhóm đều có thể nhận tệp lỗi', '~ All three groups can receive the faulty file')],
      highlighted: groups, flows: send(groups, true), metrics: unknown,
    },
    {
      id: 'mismatch', chapter: incident, title: t('Giá trị thứ 21 ở đâu?', 'Where is value 21?'),
      body: [t('Mẫu khai báo 21 trường nhưng bộ cảm biến chỉ truyền 20 giá trị. Quy tắc mới cần xét trường cuối nên bộ xử lý đọc vượt giới hạn. Lỗi trong nhân có thể làm cả máy dừng.',
        'The template declared 21 fields but the sensor supplied 20 values. Evaluating the last field caused an out-of-bounds read. A kernel fault can halt the whole machine.')],
      changes: [t('~ Xem bên trong một máy', '~ Inspect one device')],
      visible: ['template', 'data', 'kernel'], highlighted: ['data'],
      flows: [{ route: ['template', 'data', 'kernel'], kind: 'fault', caption: t('Đọc quá cuối danh sách', 'Read past the end') }], metrics: unknown,
    },
    {
      id: 'scale', chapter: incident, title: t('Mẫu số nào phù hợp?', 'Which denominator matters?'),
      body: [t('Microsoft ước tính 8,5 triệu thiết bị bị ảnh hưởng, dưới 1% số máy Windows. Nhiều máy trong cùng tổ chức nhận chung một thay đổi.',
        'Microsoft estimated 8.5 million affected devices, under 1% of Windows machines. Many devices in each organisation shared the same change.')],
      changes: [t('~ Trở lại toàn hệ thống', '~ Return to the fleet')],
      visible: fleet, flows: send(groups, true), metrics: impact,
    },
    {
      id: 'services', chapter: incident, title: t('Khi quầy làm thủ tục ngừng hoạt động', 'When check-in stops'),
      body: [t('Hãng bay cần máy để làm thủ tục và xếp lịch tổ bay. Nhiều quầy cùng ngừng hoạt động khiến hành khách phải chờ dù máy bay vẫn sẵn sàng.',
        'Airlines rely on computers for check-in and crew scheduling. Simultaneous outages can strand passengers even when aircraft are ready.')],
      changes: [t('− Dừng phát tệp lỗi', '− Faulty distribution stops')],
      highlighted: ['critical'], flows: [], metrics: impact,
    },
    {
      id: 'recovery', chapter: incident, title: t('Bản sửa không đến được máy', 'The fix cannot reach the device'),
      body: [t('Máy có thể gặp lỗi trước khi kết nối mạng. Nhân viên hỗ trợ có thể phải dùng môi trường khôi phục và cần khóa khôi phục BitLocker để mở ổ đĩa.',
        'A device may crash before networking starts. Support staff may need a recovery environment and a BitLocker recovery key to unlock the disk.')],
      changes: [t('− Mất đường cập nhật thông thường', '− Normal update path unavailable')],
      visible: groups, highlighted: groups, flows: [], metrics: { ...impact, rollout: t('Khôi phục riêng', 'Individual recovery') },
    },
    {
      id: 'availability', chapter: t('Bài học', 'Insight'), title: t('Tính sẵn sàng cũng cần được bảo vệ', 'Availability needs protection too'),
      body: [t('Không có kẻ tấn công. Dữ liệu vẫn có thể nguyên vẹn và bí mật trong khi nhân viên điều phối không thể truy cập khi cần.',
        'There was no attacker. Data can remain intact and confidential while dispatchers cannot access it when needed.')],
      changes: [t('~ Xét dịch vụ thiết yếu', '~ Focus on essential services')],
      visible: fleet, highlighted: ['critical'], flows: [], metrics: impact,
    },
    {
      id: 'fastly', chapter: t('Đối chiếu', 'Comparison'), title: t('Một cấu hình hợp lệ ở Fastly', 'A valid Fastly configuration'),
      body: [t('Ngày 8/6/2021, một cấu hình hợp lệ kích hoạt lỗi tiềm ẩn khiến 85% mạng Fastly trả lỗi. Trong 49 phút, 95% mạng đã hoạt động bình thường trở lại.',
        'On 8 June 2021 a valid configuration triggered a latent bug. Errors reached 85% of Fastly’s network. Within 49 minutes 95% was operating normally again.')],
      changes: [t('~ Đổi đơn vị sang tỷ lệ mạng', '~ Switch to network share')],
      visible: ['config', 'cdn', 'sites'], flows: [{ route: ['config', 'cdn', 'sites'], kind: 'fault', caption: t('Trang trả lỗi', 'Sites return errors') }],
      metrics: { affected: t('85% mạng Fastly', '85% of Fastly’s network'), rollout: t('Toàn mạng', 'Network-wide') },
    },
    {
      id: 'canary', chapter: prevention, title: t('Dừng ở nhóm thử', 'Stop at the canaries'),
      body: [t('Giả sử chỉ 1.000 máy thử nhận tệp lỗi. Nếu hệ thống phát hiện lỗi khởi động và dừng phát hành ngay, hai nhóm còn lại không nhận tệp.',
        'Suppose only 1,000 test devices receive the faulty file. If boot failures halt distribution immediately, the other two groups avoid it.')],
      changes: [t('~ Chỉ mở đợt đầu', '~ Open only the first ring')],
      visible: fleet, highlighted: ['test'], flows: send(['test'], true), metrics: { affected: t('Tối đa 1.000 máy', 'At most 1,000 devices'), rollout: first },
    },
    {
      id: 'expand', chapter: prevention, title: t('Khi nào mở đợt hai?', 'When should ring two open?'),
      body: [t('Thử lại với bản đã sửa. Sau một giờ, máy thử vẫn báo hoạt động bình thường nên nhóm văn phòng nhận bản mới. Nhóm điều phối vẫn chờ và chưa có quy tắc bảo vệ mới.',
        'Retry with corrected content. After an hour the canaries still report good health, so office PCs receive it. Dispatch still waits without the new protection.')],
      changes: [t('+ Mở đợt hai sau khi kiểm tra', '+ Open ring two after checks')],
      highlighted: ['staff'], flows: send(['staff']), metrics: { affected: zero, rollout: t('Đợt 2/3', 'Ring 2 of 3') },
    },
    {
      id: 'customer', chapter: prevention, title: t('Chuẩn bị từ phía khách hàng', 'Prepare on the customer side'),
      body: [t('Chọn máy thử đại diện cho máy thật. Diễn tập cách lấy khóa khôi phục có kiểm soát khi hệ thống chính ngừng hoạt động. Để máy điều phối nhận sau cùng.',
        'Choose representative test machines. Rehearse authorised access to recovery keys during an outage. Schedule dispatch devices last.')],
      changes: [t('~ Thử chính sách của tổ chức', '~ Try a customer policy')],
      highlighted: ['critical'], flows: send(['test']), metrics: { affected: zero, rollout: t('Máy thử trước', 'Test PCs first') },
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Ba lớp bảo vệ', 'Three safeguards'),
      body: [t('Kiểm tra số giá trị trước khi đọc. Theo dõi máy thử trước khi mở rộng. Chuẩn bị khôi phục ngoại tuyến nếu máy không thể khởi động.',
        'Check the value count before reading. Monitor canaries before expanding. Prepare offline recovery for devices that cannot boot.')],
      changes: [t('~ Xem lại đợt đầu thành công', '~ Review a healthy first ring')],
      highlighted: ['test'], flows: send(['test']), metrics: { affected: zero, rollout: first },
    },
  ],
};

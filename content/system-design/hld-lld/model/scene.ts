import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const outside = ['gateway', 'orders', 'payments', 'events', 'couriers', 'locations', 'ledger'];
const inside = ['controller', 'rules', 'repo', 'table', 'adapter'];
const place = { route: ['gateway', 'orders'], kind: 'call', caption: t('Đặt đơn', 'POST /orders') };
const dispatch = { route: ['orders', 'events', 'couriers'], kind: 'event', caption: t('Đơn đã đặt', 'OrderPlaced') };
const pay = { route: ['orders', 'payments', 'ledger'], kind: 'call', caption: t('Ghi giao dịch', 'Record payment') };
const track = { route: ['couriers', 'locations'], kind: 'call', caption: t('Cập nhật vị trí', 'Update position') };
const save = { route: ['controller', 'rules', 'repo', 'table'], kind: 'call', caption: t('Kiểm tra rồi lưu', 'Validate and persist') };
const high = {
  zoom: t('Toàn hệ thống', 'Whole system'), unit: t('Dịch vụ, kho, hàng đợi', 'Services, stores, queues'),
  output: t('Sơ đồ kiến trúc', 'Architecture diagram'),
};
const low = {
  zoom: t('Một dịch vụ', 'One service'), unit: t('Lớp, bảng, trạng thái', 'Classes, tables, states'),
  output: t('Thiết kế lớp và bảng', 'Classes and schema'),
};

export const scene: SceneLesson = {
  id: 'hld-lld',
  entities: [
    { id: 'gateway', kind: 'server', label: t('Cổng API', 'API gateway'), x: 85, y: 160 },
    { id: 'orders', kind: 'server', label: t('Đơn hàng', 'Orders'), x: 275, y: 160 },
    { id: 'events', kind: 'queue', label: t('Sự kiện', 'Events'), x: 275, y: 60 },
    { id: 'couriers', kind: 'server', label: t('Giao hàng', 'Couriers'), x: 455, y: 60 },
    { id: 'locations', kind: 'database', label: t('Vị trí', 'Locations'), x: 630, y: 60 },
    { id: 'payments', kind: 'server', label: t('Thanh toán', 'Payments'), x: 455, y: 255 },
    { id: 'ledger', kind: 'database', label: t('Giao dịch', 'Ledger'), x: 630, y: 255 },
    { id: 'controller', kind: 'generic', label: t('Nhận HTTP', 'Controller'), x: 85, y: 160 },
    { id: 'rules', kind: 'generic', label: t('Quy tắc đơn', 'Order rules'), x: 275, y: 160 },
    { id: 'repo', kind: 'generic', label: t('Truy cập dữ liệu', 'Repository'), x: 455, y: 60 },
    { id: 'table', kind: 'database', label: t('Bảng đơn', 'Orders table'), x: 630, y: 60 },
    { id: 'adapter', kind: 'generic', label: t('Gọi thanh toán', 'Payment client'), x: 455, y: 255 },
  ],
  links: [['gateway', 'orders'], ['orders', 'events'], ['events', 'couriers'], ['couriers', 'locations'],
    ['orders', 'payments'], ['payments', 'ledger'], ['controller', 'rules'], ['rules', 'repo'],
    ['repo', 'table'], ['rules', 'adapter']],
  legend: { call: t('Lời gọi', 'Call'), event: t('Thông báo', 'Event') },
  metrics: [
    { id: 'zoom', label: t('Phạm vi', 'Scope'), direction: 'neutral' },
    { id: 'unit', label: t('Thành phần', 'Units'), direction: 'neutral' },
    { id: 'output', label: t('Tài liệu', 'Deliverable'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'zoom', chapter: t("Tổng thể", "Architecture"),
      title: t("Một đơn ăn, hai góc nhìn", "Two views of a food order"),
      body: [t("Khách đặt món qua cổng API. Từ ngoài ta thấy dịch vụ Đơn hàng. Bên trong nó còn có quy tắc xác định lúc nào khách được hủy.", "A customer orders through the API gateway. From outside we see Orders. Inside it a rule determines when cancellation is allowed.")],
      changes: [t("+ Theo dấu yêu cầu", "+ Trace the request")],
      metrics: high, visible: outside, flows: [place],
    },
    {
      id: 'map', chapter: t("Tổng thể", "Architecture"),
      title: t("Ai giữ dữ liệu nào?", "Who owns each record?"),
      body: [t("Thanh toán ghi sổ giao dịch. Giao hàng giữ vị trí mới nhất của tài xế. Sơ đồ tổng thể chỉ ra dịch vụ nào chịu trách nhiệm khi dữ liệu sai.", "Payments maintains the ledger. Couriers owns the latest driver positions. This map tells us who investigates a bad record.")],
      changes: [t("+ Hai kho riêng", "+ Separate stores")],
      metrics: high, highlighted: ["ledger", "locations"], flows: [pay, track],
    },
    {
      id: 'events', chapter: t("Tổng thể", "Architecture"),
      title: t("Tìm tài xế sau khi nhận đơn", "Dispatch after acceptance"),
      body: [t("Đơn hàng phát OrderPlaced để Giao hàng xử lý sau. Khi tài xế bận, đơn đã nhận có thể chờ. Kho khóa–giá trị phù hợp với vị trí thường xuyên bị ghi đè, còn sổ giao dịch cần cập nhật nhất quán.", "Orders emits OrderPlaced for later dispatch. An accepted order can wait for a driver. A key-value store suits frequent position overwrites, while ledger changes need transactional consistency.")],
      changes: [t("+ Tách khâu điều phối", "+ Decouple dispatch")],
      metrics: high, highlighted: ["events"], flows: [place, dispatch, track],
    },
    {
      id: 'inside', chapter: t("Chi tiết", "Internals"),
      title: t("Mở dịch vụ Đơn hàng", "Open the Orders service"),
      body: [t("Bộ điều khiển nhận HTTP rồi chuyển dữ liệu cho lớp nghiệp vụ. Lớp này gọi bộ truy cập dữ liệu để lưu đơn và dùng một đầu mối riêng để liên hệ Thanh toán.", "The HTTP controller passes input to the business rules. Those rules use a repository to save orders and a dedicated client to contact Payments.")],
      changes: [t("~ Chuyển sang các lớp", "~ Show internal classes")],
      metrics: low, visible: inside, flows: [save, { route: ['rules', 'adapter'], kind: 'call', caption: t('Yêu cầu thu tiền', 'Request payment') }],
    },
    {
      id: 'states', chapter: t("Chi tiết", "Internals"),
      title: t("Khi nào được hủy đơn?", "When can an order be cancelled?"),
      body: [t("Cho phép hủy đơn mới đặt hoặc đã trả tiền. Khi bếp bắt đầu nấu, phải từ chối. Kiểm tra trạng thái và ghi thay đổi trong cùng thao tác có điều kiện để tránh hai cập nhật trái ngược.", "Allow cancellation for placed or paid orders. Refuse once cooking starts. Check the state and write conditionally in one operation so competing updates cannot both win.")],
      changes: [t("+ Kiểm tra trạng thái", "+ Guard state transitions")],
      metrics: low, highlighted: ["rules", "table"], flows: [save],
    },
    {
      id: 'contract', chapter: t("Phối hợp", "Integration"),
      title: t("Giữ lời hứa với bên gọi", "Keep the public contract"),
      body: [t("Đội Đơn hàng có thể thay lớp lưu trữ nếu POST /orders vẫn nhận và trả dữ liệu như đã cam kết, còn OrderPlaced vẫn báo đúng thời điểm nhận đơn.", "Orders can replace its repository if POST /orders preserves its request and response semantics and OrderPlaced still signals acceptance at the agreed time.")],
      changes: [t("~ Trở lại ranh giới dịch vụ", "~ Return to service boundaries")],
      metrics: { zoom: t('Ranh giới', 'Boundaries'), unit: t('API và sự kiện', 'APIs and events'), output: t('Hợp đồng API', 'API contract') },
      visible: outside, flows: [place, dispatch],
    },
    {
      id: 'risk', chapter: t("Phối hợp", "Integration"),
      title: t("Chọn chỗ cần đi sâu", "Pick a risk to examine"),
      body: [t("Với 40.000 cập nhật vị trí mỗi giây, hãy xét sức tải của kho. Với một lần thu tiền hết thời gian chờ, hãy xét cách dùng lại mã giao dịch để bên nhận nhận ra yêu cầu lặp.", "At 40,000 position updates per second, examine store capacity. After a payment timeout, examine how reusing a transaction ID lets the recipient recognize a retry.")],
      changes: [t("~ Từ tải đến xử lý lặp", "~ From load to retry handling")],
      metrics: { zoom: t('Tổng thể rồi chi tiết', 'Top down'), unit: t('Điểm rủi ro', 'Risk areas'), output: t('Sơ đồ kèm phân tích', 'Diagram and analysis') },
      highlighted: ['payments', 'locations'], flows: [pay, track],
    },
    {
      id: 'recap', chapter: t("Phối hợp", "Integration"),
      title: t("Ghi quyết định đúng chỗ", "Document each decision"),
      body: [t("Ghi lý do dùng sự kiện trên sơ đồ chung để các đội cùng xem xét. Ghi quy tắc hủy bên cạnh thiết kế bảng và lớp để đội Đơn hàng kiểm tra khi sửa mã.", "Record the reason for dispatch events on the shared diagram. Keep cancellation rules beside the class and table design so the Orders team can check them during changes.")],
      changes: [t("~ Ghép hai góc nhìn", "~ Connect both views")],
      metrics: high, flows: [place, dispatch, pay, track],
    },
  ],
};

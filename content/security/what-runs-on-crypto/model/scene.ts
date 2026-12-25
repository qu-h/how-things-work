import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const yes = t('Có', 'Yes'), no = t('Không', 'No');
const state = (lockedLinks: number, eveReads: ReturnType<typeof t> | null, stones: number | null = null) =>
  ({ lockedLinks, eveReads, stones });
const request: SceneFlow = { route: ['phone', 'tower', 'bank'], kind: 'plain', caption: t('Tra số dư', 'Balance inquiry'), bounce: true };
const copy: SceneFlow = { route: ['tower', 'eve'], kind: 'plain', caption: t('Số dư', 'Balance') };
const open: SceneFlow[] = [
  request,
  { route: ['card', 'bank'], kind: 'plain', caption: t('Duyệt thẻ', 'Card approval') },
  { route: ['grid', 'plant'], kind: 'plain', caption: t('Lệnh điều độ', 'Dispatch order') },
  { route: ['wallet', 'peers'], kind: 'plain', caption: t('Giao dịch', 'Transaction') },
];
const radio: SceneFlow = { route: ['phone', 'tower'], kind: 'safe', caption: t('Vô tuyến', 'Radio') };
const protectedFlows = [
  radio, ...open.map(flow => ({ ...flow, kind: 'safe' })),
  { ...copy, kind: 'safe', caption: t('Bản mã', 'Ciphertext') },
];

export const scene: SceneLesson = {
  id: 'what-runs-on-crypto',
  entities: [
    { id: 'phone', kind: 'client', label: t('Điện thoại', 'Phone'), x: 90, y: 55 },
    { id: 'tower', kind: 'device', label: t('Trạm', 'Tower'), x: 350, y: 55 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 620, y: 55 },
    { id: 'eve', kind: 'attacker', label: t('Eve', 'Eve'), x: 350, y: 145 },
    { id: 'card', kind: 'device', label: t('Máy đọc thẻ', 'Terminal'), x: 620, y: 145 },
    { id: 'grid', kind: 'generic', label: t('Điều độ', 'Dispatch'), x: 90, y: 210 },
    { id: 'plant', kind: 'generic', label: t('Nhà máy', 'Plant'), x: 350, y: 210 },
    { id: 'wallet', kind: 'client', label: t('Ví', 'Wallet'), x: 90, y: 280 },
    { id: 'peers', kind: 'server', label: t('Mạng Bitcoin', 'Bitcoin peers'), x: 350, y: 280 },
  ],
  links: [['phone', 'tower'], ['tower', 'bank'], ['tower', 'eve'], ['card', 'bank'], ['grid', 'plant'], ['wallet', 'peers']],
  legend: { plain: t('Chưa bảo vệ', 'Unprotected'), safe: t('Có bảo vệ', 'Protected') },
  metrics: [
    { id: 'lockedLinks', label: t('Lớp hoạt động', 'Active protections'), max: 5, direction: 'higher' },
    { id: 'eveReads', label: t('Eve đọc được số dư?', 'Can Eve read the balance?'), direction: 'neutral' },
    { id: 'stones', label: t('Thành phần khả dụng', 'Available components'), max: 4, direction: 'higher' },
  ],
  steps: [
    {
      id: 'morning', chapter: t("Bối cảnh", "Setup"),
      title: t("Tra số dư", "Checking a balance"),
      body: [t("Điện thoại gửi yêu cầu qua trạm thu phát. Ngân hàng trả số dư theo chiều ngược lại.", "A phone sends a request through a cell tower. The bank returns the balance in the opposite direction.")],
      changes: [t("+ Yêu cầu đầu tiên", "+ First request")],
      metrics: state(0, null), visible: ['phone', 'tower', 'bank'], flows: [request],
    },
    {
      id: 'city', chapter: t("Quan sát", "Observation"),
      title: t("Thành phố trao đổi dữ liệu", "A city of messages"),
      body: [t("Máy đọc thẻ xin duyệt giao dịch, trung tâm điều độ gửi lệnh đến nhà máy và ví phát giao dịch Bitcoin.", "A terminal requests approval, dispatch sends a plant command and a wallet broadcasts a Bitcoin transaction.")],
      changes: [t("+ Ba luồng mới", "+ Three more flows")],
      metrics: state(0, null), added: ['card', 'grid', 'plant', 'wallet', 'peers'], flows: open,
    },
    {
      id: 'copy', chapter: t("Quan sát", "Observation"),
      title: t("Bản sao của Eve", "Eve’s copy"),
      body: [t("Trong cảnh giả định chưa có bảo vệ, Eve đọc được số dư từ bản sao tại nhà mạng. Yêu cầu vẫn tới đích.", "In this unprotected scenario Eve reads a balance from a carrier copy. Delivery continues normally.")],
      changes: [t("+ Bản sao trên đường truyền", "+ A network copy")],
      metrics: state(0, yes), added: ['eve'], flows: [...open, copy],
    },
    {
      id: 'layers', chapter: t("Phân tích", "Analysis"),
      title: t("Năm lớp bảo vệ", "Five protections"),
      body: [t("Liên kết vô tuyến có khóa riêng. HTTPS bảo vệ phiên đến ngân hàng. Ba luồng còn lại dùng xác thực thẻ, bảo vệ lệnh và chữ ký giao dịch.", "The radio link has its own key. HTTPS protects the bank session. The other flows use card authentication, protected commands and transaction signatures.")],
      changes: [t("+ Các lớp bảo vệ", "+ Protection layers")],
      metrics: state(5, no), flows: protectedFlows,
    },
    {
      id: 'parts', chapter: t("Phân tích", "Analysis"),
      title: t("Bốn thành phần", "Four components"),
      body: [t("AES dùng khóa bí mật để mã hóa. SHA-256 tạo giá trị băm. RSA và mật mã đường cong elliptic là hai ví dụ về công nghệ khóa công khai dùng cho chữ ký.", "AES uses a secret key for encryption. SHA-256 produces a digest. RSA and elliptic curves are examples of public-key technology used for signatures.")],
      changes: [t("+ Danh mục công nghệ", "+ Technology inventory")],
      metrics: state(5, no, 4), highlighted: ['bank', 'wallet'], flows: protectedFlows,
    },
    {
      id: 'roles', chapter: t("Phân tích", "Analysis"),
      title: t("Thiết lập và truyền dữ liệu", "Setup and transfer"),
      body: [t("Trong phiên minh họa, điện thoại kiểm tra danh tính máy chủ và thỏa thuận khóa phiên. Hai đầu dùng khóa phiên để bảo vệ dữ liệu tiếp theo.", "In this example the phone verifies the server and negotiates session keys. Both endpoints use session keys for subsequent data.")],
      changes: [t("+ Vai trò của khóa phiên", "+ Session key role")],
      metrics: state(5, no, 4), highlighted: ['phone', 'bank'], flows: protectedFlows,
    },
    {
      id: 'offline', chapter: t("Phân tích", "Analysis"),
      title: t("Tạm ngừng hai thành phần", "Two components offline"),
      body: [t("Khi bảo trì cả hai thành phần khóa công khai, bốn dịch vụ phụ thuộc tạm dừng. Liên kết vô tuyến vẫn dùng bí mật có sẵn trong SIM. Không gửi số dư khi thiếu xác thực.", "Maintenance takes both public-key components offline. Four dependent services pause. Radio still uses a preconfigured SIM secret. No balance is sent without authentication.")],
      changes: [t("+ Chế độ bảo trì", "+ Maintenance mode")],
      metrics: state(1, null, 2), highlighted: ['tower'], flows: [radio],
    },
    {
      id: 'restore', chapter: t("Phân tích", "Analysis"),
      title: t("Khôi phục dịch vụ", "Restoring service"),
      body: [t("Sau bảo trì, đội vận hành kiểm tra cấu hình, cập nhật phần mềm và nhắc người dùng xác minh yêu cầu đăng nhập bất thường.", "After maintenance the team checks configuration, updates software and reminds users to verify unexpected login requests.")],
      changes: [t("+ Dịch vụ hoạt động lại", "+ Services restored")],
      metrics: state(5, no, 4), flows: protectedFlows,
    },
    {
      id: 'planning', chapter: t("Phân tích", "Analysis"),
      title: t("Chuẩn bị thay đổi", "Planning for change"),
      body: [t("Thư giả do trí tuệ nhân tạo hỗ trợ đòi hỏi xác minh qua kênh khác. Để chuẩn bị chuyển đổi sang mật mã hậu lượng tử, đội vận hành cần biết dịch vụ nào dùng thành phần nào.", "AI-assisted impersonation calls for independent confirmation. Planning a post-quantum migration requires an inventory of which services use each component.")],
      changes: [t("+ Kế hoạch chuyển đổi", "+ Migration plan")],
      metrics: state(5, no, 4), highlighted: ['grid', 'card'], flows: protectedFlows,
    },
    {
      id: 'recap', chapter: t("Tổng kết", "Recap"),
      title: t("Kiểm kê theo dịch vụ", "Review by service"),
      body: [t("Với mỗi đường truyền, ghi rõ nội dung cần giữ kín, bên phải xác thực và cách xử lý khi thiếu khóa. Ví dụ, ngân hàng dừng giao dịch nếu không xác thực được máy chủ.", "For each path record what stays private, who must authenticate and what happens if keys are unavailable. For example, banking stops if server verification fails.")],
      changes: [t("+ Bảng kiểm dịch vụ", "+ Service checklist")],
      metrics: state(5, no, 4), flows: protectedFlows,
    },
  ],
};

import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'eve', kind: 'client', x: 90, y: 85, label: t("Eve · Globex", "Eve · Globex") },
  { id: 'alice', kind: 'client', x: 90, y: 235, label: t("Alice · Acme", "Alice · Acme") },
  { id: 'api', kind: 'server', x: 340, y: 160, label: t("API", "API") },
  { id: 'own', kind: 'database', x: 600, y: 85, label: t("1042 · Globex", "1042 · Globex") },
  { id: 'other', kind: 'database', x: 600, y: 235, label: t("1043 · Acme", "1043 · Acme") },
];

function frame(id: string, title: SceneText, flows: SceneFlow[], values: PracticeFrame['values']): PracticeFrame {
  const legend = {
    allow: t("Đúng công ty", "Same company"),
    leak: t("Lộ dữ liệu", "Disclosure"),
    deny: t("Từ chối", "Denied")
  };
  return {
    values,
    scene: {
      id, entities, legend, metrics: [],
      links: [["eve","api"],["alice","api"],["api","own"],["api","other"]],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: [...new Set(flows.flatMap(flow => flow.route))] }],
    },
  };
}

export const scenario: ChoiceScenario = {
  id: 'practice-invoice-1043', kind: 'incident',
  brief: t("Eve đăng nhập bằng tài khoản Globex. Hóa đơn 1042 thuộc Globex, còn 1043 thuộc Acme. Khi Eve đổi số trên địa chỉ, API trả cả hóa đơn của Acme vì chỉ kiểm tra đăng nhập.", "Eve signs in with her Globex account. Invoice 1042 belongs to Globex and 1043 to Acme. Changing the number in the address returns Acme’s invoice because the API only checks login."),
  ask: t("Làm sao để mỗi công ty chỉ đọc được hóa đơn của mình?", "How can each company read only its own invoices?"),
  gauges: [
    { id: 'exposed', label: t("Hóa đơn công ty khác", "Other companies’ invoices") },
    { id: 'check', label: t("API kiểm tra", "The API checks") },
    { id: 'effort', label: t("Điều kiện để đọc trái phép", "What it takes") },
  ],
  start: frame('start', t("Sai phạm vi truy cập", "Wrong access scope"), [
      { kind: 'allow', route: ["eve","api","own"], caption: t("Globex · 1042", "Globex · 1042") },
      { kind: 'leak', route: ["other","api","eve"], caption: t("Eve nhận cả 1043", "Eve also gets 1043") }
    ], {
      exposed: { value: t("Đọc được", "readable"), tone: 'bad' },
      check: { value: t("Đã đăng nhập", "logged in?"), tone: 'bad' },
      effort: { value: t("Đổi một số", "change one number"), tone: 'bad' }
    }),
  options: [
    {
      id: 'hide', verdict: 'bad',
      text: t("Bỏ nút xem hóa đơn tiếp theo", "Remove the next-invoice button"),
      explanation: t("Giao diện chỉ thay đổi cách điều hướng. API vẫn trả dữ liệu khi nhận yêu cầu trực tiếp từ người đã đăng nhập.", "The interface changes navigation alone. The API still returns data for a direct request from a signed-in user."),
      outcome: frame('hide', t("Ẩn nút trên giao diện", "Hidden button"), [
        { kind: 'leak', route: ["other","api","eve"], caption: t("API vẫn trả 1043", "API still returns 1043") }
      ], {
        exposed: { value: t("Đọc được", "readable"), tone: 'bad' },
        check: { value: t("Đã đăng nhập", "logged in?"), tone: 'bad' },
        effort: { value: t("Gọi trực tiếp API", "call the API directly"), tone: 'bad' }
      }),
    },
    {
      id: 'random', verdict: 'ok',
      text: t("Dùng mã hóa đơn dài và ngẫu nhiên", "Use long random invoice IDs"),
      explanation: t("Mã khó đoán hạn chế việc dò theo số thứ tự. Nếu mã xuất hiện trong thư hoặc ảnh chụp màn hình, API vẫn cho người biết mã đọc hóa đơn.", "Random IDs discourage guessing sequential numbers. If an ID appears in mail or a screenshot, the API still permits access with that ID."),
      outcome: frame('random', t("Mã ngẫu nhiên đã được chia sẻ", "Random ID shared"), [
        { kind: 'leak', route: ["other","api","eve"], caption: t("Liên kết vẫn mở được", "Shared link still works") }
      ], {
        exposed: { value: t("Đọc được nếu biết mã", "readable, with the id"), tone: 'warn' },
        check: { value: t("Đã đăng nhập", "logged in?"), tone: 'bad' },
        effort: { value: t("Biết mã", "learn an id"), tone: 'warn' }
      }),
    },
    {
      id: 'scope', verdict: 'best',
      text: t("Lọc theo công ty trong phiên đã xác minh, trả 404 nếu không khớp", "Scope by verified session organisation and return 404 on mismatch"),
      explanation: t("Truy vấn tìm 1043 trong Globex không có kết quả. Alice thuộc Acme vẫn đọc được. Có thể thêm chính sách bảo mật cấp hàng để bảo vệ khi ứng dụng quên bộ lọc.", "Looking up 1043 within Globex finds nothing. Alice at Acme retains access. Database row-level security can add protection if application code omits a filter."),
      outcome: frame('scope', t("Lọc theo công ty", "Company scope"), [
        { kind: 'allow', route: ["alice","api","other"], caption: t("Alice được đọc 1043", "Alice can read 1043") },
        { kind: 'allow', route: ["eve","api","own"], caption: t("Eve được đọc 1042", "Eve can read 1042") },
        { kind: 'deny', route: ["api","eve"], caption: t("1043 → 404", "1043 → 404") }
      ], {
        exposed: { value: t("Không lộ", "none"), tone: 'good' },
        check: { value: t("Thuộc công ty của người gọi", "is it the caller’s?"), tone: 'good' },
        effort: { value: t("Bị chặn", "no way in"), tone: 'good' }
      }),
    },
    {
      id: 'factor', verdict: 'bad',
      text: t("Yêu cầu xác thực hai yếu tố khi đăng nhập", "Require a second login factor"),
      explanation: t("Eve đang dùng chính tài khoản của mình và có thể xác thực thành công. API vẫn chưa kiểm tra quyền đọc hóa đơn của Acme.", "Eve uses her own account and can pass both factors. The API still skips the permission check for Acme’s invoice."),
      outcome: frame('factor', t("Đúng danh tính, sai quyền", "Identity verified, access unchecked"), [
        { kind: 'leak', route: ["other","api","eve"], caption: t("Eve vẫn nhận 1043", "Eve still gets 1043") }
      ], {
        exposed: { value: t("Đọc được", "readable"), tone: 'bad' },
        check: { value: t("Hai yếu tố đăng nhập", "logged in, twice over"), tone: 'bad' },
        effort: { value: t("Đổi một số", "change one number"), tone: 'bad' }
      }),
    },
  ],
  takeaway: t("Kiểm tra quyền trên từng hóa đơn ở mỗi yêu cầu. Khi thiếu thông tin phân quyền, mặc định từ chối.", "Check access to the specific invoice on every request. Deny access by default when permission information is missing."),
};

export const createModel = () => createPracticeModel(scenario);

import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const x = 5, y = 1, modulus = 17;
const rhs = x ** 3 + 2 * x + 2;
const opposite = (modulus - y) % modulus;

export const scene: SceneLesson = {
  id: 'elliptic-curves',
  entities: [
    { id: 'a', kind: 'generic', label: t("Điểm G", "Base G"), x: 110, y: 75 },
    { id: 'b', kind: 'generic', label: t("Điểm công khai", "Public point"), x: 610, y: 75 },
    { id: 'c', kind: 'generic', label: t("Số riêng", "Private scalar"), x: 110, y: 245 },
    { id: 'd', kind: 'generic', label: t("Điểm chung", "Shared point"), x: 610, y: 245 },
  ],
  links: [["a","b"],["c","b"],["b","d"]],
  legend: { focus: t('Quan hệ đang xét', 'Relationship in focus') },
  metrics: [{ id: 'state', label: t("Đại lượng đang xét", "Quantity in focus"), direction: 'neutral' }],
  steps: [
    {
      id: 'size', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Chi phí gửi khóa", "Sending a key"),
      body: [t("Khóa công khai chiếm chỗ trong chứng thư. Khi so sánh RSA và ECC, hãy giữ cùng mục tiêu an toàn.", "Public keys take space in certificates. Hold the security target fixed when comparing RSA and ECC.")],
      changes: [t("~ RSA / ECC", "~ RSA / ECC")],
      metrics: { state: t("RSA / ECC", "RSA / ECC") }, highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Chi phí gửi khóa", "Sending a key") }],
    },
    {
      id: 'curve', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Một điểm hợp lệ", "A valid point"),
      body: [t("Ví dụ nhỏ không an toàn. Trên số thực, (1, 2) thuộc y² = x³ + 2x + 1 vì hai vế cùng bằng 4.", "Insecure toy example. Over the reals (1, 2) lies on y² = x³ + 2x + 1 because both sides equal 4.")],
      changes: [t("~ (1, 2)", "~ (1, 2)")],
      metrics: { state: t("(1, 2)", "(1, 2)") }, highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Một điểm hợp lệ", "A valid point") }],
    },
    {
      id: 'add', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Cộng hai điểm", "Adding points"),
      body: [t("Trên đồ thị thực, nối hai điểm khác nhau. Phản chiếu giao điểm thứ ba qua trục ngang để lấy tổng. Hai điểm đối nhau cho điểm vô cực O.", "On the real graph join two distinct points. Reflect the third intersection across the horizontal axis to get the sum. Opposites sum to the point at infinity O.")],
      changes: [t("~ P + Q", "~ P + Q")],
      metrics: { state: t("P + Q", "P + Q") }, highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Cộng hai điểm", "Adding points") }],
    },
    {
      id: 'multiply', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Nhân vô hướng", "Scalar multiplication"),
      body: [t("Tiếp tuyến tại G thay cho dây cung khi nhân đôi. Cộng thêm G cho 3G. Số 3 chỉ để minh họa, không an toàn.", "The tangent at G replaces the chord for doubling. Add G again for 3G. The toy scalar 3 is insecure.")],
      changes: [t("~ 3G = 2G + G", "~ 3G = 2G + G")],
      metrics: { state: t("3G = 2G + G", "3G = 2G + G") }, highlighted: ["c","b"],
      flows: [{ kind: 'focus', route: ["c","b"], caption: t("Nhân vô hướng", "Scalar multiplication") }],
    },
    {
      id: 'private', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Phần nào được công bố?", "What is published?"),
      body: [t("Trong nhóm chuẩn, công bố G và Q. Giữ kín k vì ai có k cũng có thể thực hiện phép toán riêng của chủ khóa.", "In a standard group publish G and Q. Keep k secret because its holder can perform the owner’s private operation.")],
      changes: [t("~ Q = kG", "~ Q = kG")],
      metrics: { state: t("Q = kG", "Q = kG") }, highlighted: ["c","b"],
      flows: [{ kind: 'focus', route: ["c","b"], caption: t("Phần nào được công bố?", "What is published?") }],
    },
    {
      id: 'field', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Tọa độ theo môđun", "Modular coordinates"),
      body: [t("Đổi sang ví dụ không an toàn y² = x³ + 2x + 2 modulo 17. Tại G, vế phải là 137, dư 1. Điểm đối có tung độ 16.", "Switch to the insecure toy curve y² = x³ + 2x + 2 modulo 17. At G the right side is 137 with remainder 1. The opposite has ordinate 16.")],
      changes: [t("~ G = (5, 1)", "~ G = (5, 1)")],
      metrics: { state: t(`G = (${x}, ${y}), −G = (${x}, ${opposite})`, `G = (${x}, ${y}), −G = (${x}, ${opposite})`) },
      callout: { kind: 'insight', text: t(`${rhs} mod ${modulus} = ${rhs % modulus} = ${y}²`, `${rhs} mod ${modulus} = ${rhs % modulus} = ${y}²`) },
      highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Tọa độ theo môđun", "Modular coordinates") }],
    },
    {
      id: 'exchange', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Hai đường đến cùng điểm", "Two paths to one point"),
      body: [t("Với A = aG và B = bG, hai bên tính aB và bA, đều bằng (ab)G. Cần xác thực khóa đối tác và dẫn xuất khóa từ kết quả.", "With A = aG and B = bG, the parties compute aB and bA, both (ab)G. Authenticate peer keys and derive keys from the result.")],
      changes: [t("~ aB = bA", "~ aB = bA")],
      metrics: { state: t("aB = bA", "aB = bA") }, highlighted: ["b","d"],
      flows: [{ kind: 'focus', route: ["b","d"], caption: t("Hai đường đến cùng điểm", "Two paths to one point") }],
    },
    {
      id: 'compare', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Đọc đúng độ dài", "Reading key sizes"),
      body: [t("P-256 và RSA với môđun 3072 bit thường được xếp ở mức an toàn cổ điển khoảng 128 bit. Độ dài chứng thư còn gồm nhiều trường khác.", "P-256 and RSA with a 3072-bit modulus are commonly placed near 128 bits of classical security. Certificates also contain other fields.")],
      changes: [t("~ P-256 / RSA-3072", "~ P-256 / RSA-3072")],
      metrics: { state: t("P-256 / RSA-3072", "P-256 / RSA-3072") }, highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Đọc đúng độ dài", "Reading key sizes") }],
    },
    {
      id: 'uses', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Hai nhiệm vụ", "Two jobs"),
      body: [t("ECDH tạo bí mật chung. ECDSA ký dữ liệu để người nhận kiểm tra nguồn gốc bằng khóa công khai đã xác thực.", "ECDH establishes a shared secret. ECDSA signs data so a recipient can check origin with an authenticated public key.")],
      changes: [t("~ ECDH / ECDSA", "~ ECDH / ECDSA")],
      metrics: { state: t("ECDH / ECDSA", "ECDH / ECDSA") }, highlighted: ["b","d"],
      flows: [{ kind: 'focus', route: ["b","d"], caption: t("Hai nhiệm vụ", "Two jobs") }],
    },
    {
      id: 'parameters', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Nguồn gốc tham số", "Parameter provenance"),
      body: [t("Hệ số và điểm cơ sở thuộc bộ tham số công khai. Quy trình chọn minh bạch giúp người khác rà soát lý do lựa chọn.", "Coefficients and the base point belong to the public parameters. Transparent generation lets reviewers examine why they were chosen.")],
      changes: [t("~ G", "~ G")],
      metrics: { state: t("G", "G") }, highlighted: ["a","b"],
      flows: [{ kind: 'focus', route: ["a","b"], caption: t("Nguồn gốc tham số", "Parameter provenance") }],
    },
    {
      id: 'migration', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Lập kế hoạch chuyển đổi", "Planning migration"),
      body: [t("Máy tính lượng tử đủ mạnh sẽ đe dọa ECC. Kiểm kê nơi dùng chữ ký và trao đổi khóa để lên kế hoạch chuyển đổi riêng.", "A sufficiently powerful quantum computer would threaten ECC. Inventory signatures and key exchanges to plan their migrations separately.")],
      changes: [t("~ PQC", "~ PQC")],
      metrics: { state: t("PQC", "PQC") }, highlighted: ["b","d"],
      flows: [{ kind: 'focus', route: ["b","d"], caption: t("Lập kế hoạch chuyển đổi", "Planning migration") }],
    },
    {
      id: 'recap', chapter: t("Đường cong elliptic", "Elliptic Curves"),
      title: t("Ranh giới bí mật", "Secret boundaries"),
      body: [t("Sơ đồ biểu diễn quan hệ toán học. Chỉ điểm công khai đi qua mạng. Dùng thư viện đã kiểm định và giao thức có xác thực.", "The arrows show mathematical dependencies. Only public points travel over the network. Use vetted libraries and authenticated protocols.")],
      changes: [t("~ k → Q", "~ k → Q")],
      metrics: { state: t("k → Q", "k → Q") }, highlighted: ["c","b","d"],
      flows: [{ kind: 'focus', route: ["c","b","d"], caption: t("Ranh giới bí mật", "Secret boundaries") }],
    },
  ],
};

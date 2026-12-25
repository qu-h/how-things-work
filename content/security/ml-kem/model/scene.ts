import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
// Insecure scalar illustration only.
const mod = (n: number) => ((n % 17) + 17) % 17;
const a = 3, s = 2, r = 2;
const b = mod(a*s + 1);
const u = mod(a*r + 1);
const v = mod(b*r + 1 + 8);
const residue = mod(v - s*u);
const distance = (center: number) => Math.min(mod(residue-center), mod(center-residue));

export const scene: SceneLesson = {
  id: 'ml-kem',
  entities: [
    { id: 'a', kind: 'generic', label: t("Alice", "Alice"), x: 130, y: 65 },
    { id: 'b', kind: 'generic', label: t("Bob", "Bob"), x: 580, y: 65 },
    { id: 'c', kind: 'generic', label: t("Bản mã", "Ciphertext"), x: 580, y: 255 },
    { id: 'd', kind: 'generic', label: t("Giải đóng gói", "Decaps"), x: 130, y: 255 },
  ],
  links: [['a','b'], ['b','c'], ['c','d'], ['d','a']],
  legend: { trace: t('Theo dõi', 'Trace') },
  metrics: [
    { id: 'state', label: t("Đại lượng", "Quantity"), direction: 'neutral' },
    { id: 'value', label: t("Giá trị", "Value"), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'kem', chapter: t("Cơ sở", "Foundations"),
      title: t("Ai giữ khóa nào?", "Who holds which key?"),
      body: [t("Alice giữ khóa giải đóng gói. Bob nhận khóa đóng gói công khai qua kênh đã xác thực.", "Alice retains the decapsulation key. Bob receives the public encapsulation key over an authenticated channel.")],
      changes: [t("~ Khóa công khai", "~ Public key")],
      metrics: { state: t("Khóa công khai", "Public key"), value: null },
      highlighted: ['b'],
      flows: [{ route: ["a","b"], kind: 'trace', caption: t("Ai giữ khóa nào?", "Who holds which key?") }],
    },
    {
      id: 'public', chapter: t("Cơ sở", "Foundations"),
      title: t("Ví dụ không an toàn", "Insecure toy example"),
      body: [t("Chọn a = 3, s = 2 và sai số 1. Alice công bố a và b = (3 × 2 + 1) mod 17 = 7, giữ s.", "Take a = 3, s = 2 and error 1. Alice publishes a and b = (3 × 2 + 1) mod 17 = 7 and keeps s.")],
      changes: [t("~ b mod 17", "~ b mod 17")],
      metrics: { state: t("b mod 17", "b mod 17"), value: b },
      highlighted: ['b'],
      flows: [{ route: ["a","b"], kind: 'trace', caption: t("Ví dụ không an toàn", "Insecure toy example") }],
    },
    {
      id: 'encode', chapter: t("Cơ sở", "Foundations"),
      title: t("Biểu diễn một bit", "Encode one bit"),
      body: [t("Bob dùng r = 2 và mã hóa bit 1 bằng 8. Tính u = 3r + 1 = 7 và v = (7r + 1 + 8) mod 17 = 6. Cặp gửi đi là (7,6).", "Bob uses r = 2 and encodes bit one as 8. Compute u = 3r + 1 = 7 and v = (7r + 1 + 8) mod 17 = 6. The transmitted pair is (7,6).")],
      changes: [t("~ v mod 17", "~ v mod 17")],
      metrics: { state: t("v mod 17", "v mod 17"), value: v },
      highlighted: ['c'],
      flows: [{ route: ["b","c"], kind: 'trace', caption: t("Biểu diễn một bit", "Encode one bit") }],
    },
    {
      id: 'decode', chapter: t("Cơ sở", "Foundations"),
      title: t("Quay quanh vòng số", "Wrap around the circle"),
      body: [t("Alice tính (v − su) mod 17. Vì 6 − 14 = −8, cộng 17 được 9. Tâm 8 gần hơn tâm 0 nên đọc được bit 1.", "Alice computes (v − su) mod 17. Since 6 − 14 = −8, adding 17 gives 9. Center 8 is closer than 0 so she reads one.")],
      changes: [t("~ Phần dư", "~ Residue")],
      metrics: { state: t("Phần dư", "Residue"), value: residue },
      highlighted: ['d'],
      flows: [{ route: ["c","d"], kind: 'trace', caption: t("Quay quanh vòng số", "Wrap around the circle") }],
    },
    {
      id: 'noise', chapter: t("Ví dụ", "Example"),
      title: t("Sai số còn lại", "Residual error"),
      body: [t("Hai tích asr triệt tiêu. Phần sai số là 1 × 2 + 1 − 2 × 1 = 1. Dịch một đơn vị chưa làm đổi tâm gần nhất.", "The two asr products cancel. Error contributes 1 × 2 + 1 − 2 × 1 = 1. A one-unit shift preserves the nearest center.")],
      changes: [t("~ Khoảng cách đến 8", "~ Distance to 8")],
      metrics: { state: t("Khoảng cách đến 8", "Distance to 8"), value: distance(8) },
      highlighted: ['a'],
      flows: [{ route: ["d","a"], kind: 'trace', caption: t("Sai số còn lại", "Residual error") }],
    },
    {
      id: 'observer', chapter: t("Ví dụ", "Example"),
      title: t("Dữ liệu trên đường truyền", "Public transcript"),
      body: [t("Người quan sát thấy khóa công khai và bản mã. Số nhỏ ở đây không bảo mật được dữ liệu. Bí mật chung thật không được gửi trực tiếp.", "An observer sees the public key and ciphertext. These small numbers provide no secrecy. The real shared secret is never sent directly.")],
      changes: [t("~ Dữ liệu công khai", "~ Public data")],
      metrics: { state: t("Dữ liệu công khai", "Public data"), value: null },
      highlighted: ['c'],
      flows: [{ route: ["a","b","c"], kind: 'trace', caption: t("Dữ liệu trên đường truyền", "Public transcript") }],
    },
    {
      id: 'scale', chapter: t("Ví dụ", "Example"),
      title: t("Bí mật dài 32 byte", "A 32-byte secret"),
      body: [t("ML-KEM dùng vectơ đa thức và hàm băm để tạo bí mật chung 256 bit. Lặp ví dụ nhỏ 256 lần không tạo ra ML-KEM.", "ML-KEM uses polynomial vectors and hashing to produce a 256-bit shared secret. Repeating the toy 256 times does not implement ML-KEM.")],
      changes: [t("~ Bí mật (byte)", "~ Secret (bytes)")],
      metrics: { state: t("Bí mật (byte)", "Secret (bytes)"), value: 256 / 8 },
      highlighted: ['a'],
      flows: [{ route: ["d","a"], kind: 'trace', caption: t("Bí mật dài 32 byte", "A 32-byte secret") }],
    },
    {
      id: 'transform', chapter: t("Ví dụ", "Example"),
      title: t("Kiểm tra tính nhất quán", "Consistency check"),
      body: [t("Khi giải đóng gói, bên nhận tạo lại bản mã để so sánh. Với bản mã đúng độ dài nhưng không khớp, cơ chế dùng bí mật thay thế.", "During decapsulation the recipient reconstructs the ciphertext for comparison. A mismatch on a correctly sized ciphertext selects a fallback secret.")],
      changes: [t("~ Kiểm tra nội bộ", "~ Internal check")],
      metrics: { state: t("Kiểm tra nội bộ", "Internal check"), value: null },
      highlighted: ['a'],
      flows: [{ route: ["b","c","d","a"], kind: 'trace', caption: t("Kiểm tra tính nhất quán", "Consistency check") }],
    },
    {
      id: 'bytes', chapter: t("Ứng dụng", "Applications"),
      title: t("Chi phí ML-KEM-768", "ML-KEM-768 cost"),
      body: [t("Khóa đóng gói 1184 byte và bản mã 1088 byte đi theo hai chiều. Tổng 2272 byte chưa gồm tiêu đề giao thức.", "The 1184-byte encapsulation key and 1088-byte ciphertext travel in opposite directions. Their 2272 bytes exclude protocol headers.")],
      changes: [t("~ Tổng số byte", "~ Total bytes")],
      metrics: { state: t("Tổng số byte", "Total bytes"), value: 1184 + 1088 },
      highlighted: ['c'],
      flows: [{ route: ["a","b","c"], kind: 'trace', caption: t("Chi phí ML-KEM-768", "ML-KEM-768 cost") }],
    },
    {
      id: 'standard', chapter: t("Ứng dụng", "Applications"),
      title: t("Từ Kyber đến tiêu chuẩn", "From Kyber to a standard"),
      body: [t("ML-KEM phát triển từ Kyber. Khi kiểm tra tương thích, hai bên cần thống nhất phiên bản tiêu chuẩn và bộ tham số.", "ML-KEM grew out of Kyber. For interoperability both peers must agree on the standard version and parameter set.")],
      changes: [t("~ FIPS 203", "~ FIPS 203")],
      metrics: { state: t("FIPS 203", "FIPS 203"), value: null },
      highlighted: ['b'],
      flows: [{ route: ["a","b"], kind: 'trace', caption: t("Từ Kyber đến tiêu chuẩn", "From Kyber to a standard") }],
    },
    {
      id: 'implementation', chapter: t("Ứng dụng", "Applications"),
      title: t("Giới hạn triển khai", "Implementation limits"),
      body: [t("Giải đóng gói hợp lệ vẫn có xác suất sai rất nhỏ. Dùng thư viện được kiểm tra để hạn chế rò rỉ qua thời gian xử lý.", "Valid decapsulation still has a tiny failure probability. Use reviewed libraries to limit timing leakage.")],
      changes: [t("~ Triển khai", "~ Implementation")],
      metrics: { state: t("Triển khai", "Implementation"), value: null },
      highlighted: ['d'],
      flows: [{ route: ["c","d"], kind: 'trace', caption: t("Giới hạn triển khai", "Implementation limits") }],
    },
    {
      id: 'recap', chapter: t("Ứng dụng", "Applications"),
      title: t("Hai đầu cùng giữ bí mật", "Two local copies"),
      body: [t("Bob giữ bí mật khi đóng gói. Alice nhận bí mật khi giải đóng gói thành công. Giao thức tiếp theo dẫn xuất khóa sử dụng riêng cho từng mục đích.", "Bob keeps the secret at encapsulation. Alice obtains it on successful decapsulation. The enclosing protocol derives purpose-specific keys.")],
      changes: [t("~ Bí mật mỗi bên (byte)", "~ Secret per peer (bytes)")],
      metrics: { state: t("Bí mật mỗi bên (byte)", "Secret per peer (bytes)"), value: 32 },
      highlighted: ['a'],
      flows: [{ route: ["b","c","d","a"], kind: 'trace', caption: t("Hai đầu cùng giữ bí mật", "Two local copies") }],
    },
  ],
};

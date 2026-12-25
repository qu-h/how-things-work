import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const branches = [t("Xác minh", "Verify"), t("Bảo mật", "Protect")] as const;

const frames = [
  { id: "forward", branch: 0, title: t("Hai chiều khác nhau", "Different directions"),
    text: t("Bệnh viện tạo chữ ký bằng khóa riêng. Kho dùng khóa công khai đã xác thực để kiểm tra mà không cần giữ khóa riêng.", "The hospital signs with a private key. The archive verifies with an authenticated public key without holding the private key.") },
  { id: "product", branch: 0, title: t("Phép nhân", "Multiplication"),
    text: t("Trong RSA, môđun công khai được tạo từ các số nguyên tố bí mật. Phép nhân chỉ là một phần của quá trình tạo khóa.", "In RSA the public modulus is formed from secret primes. Multiplication is only part of key generation.") },
  { id: "assumption", branch: 1, title: t("Điều phải giả định", "What we assume"),
    text: t("RSA dựa vào giả định tính toán. Việc công bố môđun là chủ ý của thiết kế. Các thừa số phải được bảo vệ.", "RSA relies on computational assumptions. Publishing the modulus is intentional. Its factors must stay protected.") },
  { id: "scale", branch: 1, title: t("Chọn tham số", "Choosing parameters"),
    text: t("Kích thước khóa có ý nghĩa trong từng họ thuật toán. Kho dùng cấu hình chuẩn của thư viện thay vì tự chọn số nguyên tố.", "Key sizes have meaning within an algorithm family. The archive uses standard library profiles instead of choosing primes itself.") },
  { id: "group", branch: 1, title: t("Thỏa thuận khóa", "Key agreement"),
    text: t("Một số giao thức dùng nhóm toán học và giả định liên quan đến logarit rời rạc. Hai bên vẫn phải xác thực danh tính.", "Some protocols use mathematical groups and assumptions related to discrete logarithms. The parties still need authentication.") },
  { id: "digest", branch: 0, title: t("Dấu vân tay số", "Digital fingerprint"),
    text: t("Kho so sánh bản tóm lược với giá trị đã xác thực. Một giá trị băm được gửi kèm tệp không tự chứng minh nguồn gốc.", "The archive compares a digest with an authenticated reference. A digest attached to a file alone cannot prove its origin.") },
  { id: "secret", branch: 1, title: t("Khóa đối xứng", "Symmetric key"),
    text: t("Bệnh viện dùng mã hóa có xác thực để giữ kín hồ sơ và phát hiện sửa đổi. Khóa ngẫu nhiên phải được lưu riêng.", "The hospital uses authenticated encryption for privacy and tamper detection. Its random key needs separate storage.") },
  { id: "proof", branch: 0, title: t("Phạm vi chứng minh", "Scope of a proof"),
    text: t("Một chứng minh có điều kiện phụ thuộc vào giả định và mô hình. Nó không chứng nhận phần mềm đã cài đặt đúng.", "A conditional proof depends on assumptions and a model. It cannot certify the deployed software.") },
  { id: "retire", branch: 1, title: t("Thay thuật toán cũ", "Retiring old algorithms"),
    text: t("Khi một cấu hình bị loại bỏ, kho cần biết hồ sơ nào còn phụ thuộc vào nó. Ghi phiên bản lúc tạo hồ sơ giúp tìm đúng lô.", "When a profile is retired, the archive must locate affected records. Recording the version at creation makes each batch traceable.") },
  { id: "migration", branch: 1, title: t("Thời hạn bí mật", "Confidentiality lifetime"),
    text: t("Hồ sơ cần giữ kín nhiều năm đòi hỏi kế hoạch chuyển đổi hậu lượng tử. Kiểm kê cả cơ chế trao đổi khóa và chữ ký.", "Records that must stay private for years call for post-quantum migration planning. Inventory both key exchange and signatures.") },
  { id: "review", branch: 0, title: t("Kiểm tra khi bàn giao", "Handover review"),
    text: t("Kho kiểm tra chữ ký, quyền đọc và phiên bản giao thức riêng biệt. Mỗi kết quả trả lời một câu hỏi khác nhau.", "The archive checks signature validity, read permissions and protocol version separately. Each result answers a different question.") },
] as const;

export const scene: SceneLesson = {
  id: 'hard-problems',
  entities: [
    { id: 'input', kind: 'generic', x: 90, y: 160, label: t("Hồ sơ", "Record") },
    { id: 'process', kind: 'device', x: 340, y: 160, label: t("Giao thức", "Protocol") },
    { id: 'upper', kind: 'generic', x: 610, y: 70, label: branches[0] },
    { id: 'lower', kind: 'generic', x: 610, y: 250, label: branches[1] },
  ],
  links: [['input', 'process'], ['process', 'upper'], ['process', 'lower']],
  metrics: [{ id: 'focus', label: t('Trọng tâm', 'Focus'), direction: 'neutral' }],
  legend: { trace: t('Theo dõi', 'Trace') },
  steps: frames.map(({ id, branch, title, text }) => {
    const target = branch === 0 ? 'upper' : 'lower';
    const focus = branches[branch];
    return {
      id, title, chapter: focus, body: [text],
      changes: [t('~ ' + title.vi, '~ ' + title.en)],
      metrics: { focus }, highlighted: [target],
      flows: [{ route: ['input', 'process', target], kind: 'trace', caption: title }],
    };
  }),
};

import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const branches = [t("Định dạng", "Format"), t("Kho khóa", "Key vault")] as const;

const frames = [
  { id: "drive", branch: 0, title: t("Ổ đĩa thất lạc", "Lost drive"),
    text: t("Ổ đĩa chứa bản mã và thông tin định dạng. Người quản trị cần kiểm tra xem khóa có nằm trên cùng ổ không.", "The drive contains ciphertext and format information. The administrator checks whether the key was on the same drive.") },
  { id: "public", branch: 1, title: t("Thuật toán công khai", "Public algorithm"),
    text: t("Tài liệu AES được công bố rộng rãi. Quyền sử dụng khóa được cấp riêng cho dịch vụ sao lưu.", "AES is publicly documented. Permission to use the key is granted separately to the backup service.") },
  { id: "bits", branch: 1, title: t("Thêm một bit", "One more bit"),
    text: t("Hai bit cho 4 chuỗi. Nối 0 hoặc 1 vào mỗi chuỗi cho 8 chuỗi ba bit. Đây chỉ là đồ chơi đếm, không phải khóa an toàn.", "Two bits give 4 strings. Appending zero or one to each gives 8 three-bit strings. These are insecure counting examples.") },
  { id: "legacy", branch: 0, title: t("Hồ sơ DES", "DES records"),
    text: t("DES có 56 bit khóa hiệu dụng. Nhãn DES trên bản sao lưu cũ báo cho quản trị viên biết cần chuyển đổi dữ liệu.", "DES has 56 effective key bits. A DES label flags an old backup for migration.") },
  { id: "replace", branch: 1, title: t("Đổi khóa khi chuyển đổi", "Rekey during migration"),
    text: t("Dịch vụ tạo khóa mới và kiểm tra khả năng khôi phục trước khi cho bản cũ ngừng sử dụng. Đổi tên tệp không đổi thuật toán.", "The service generates a fresh key and checks recovery before retiring the old copy. Renaming a file cannot change its algorithm.") },
  { id: "aes", branch: 0, title: t("Đọc nhãn AES-128", "Reading AES-128"),
    text: t("AES-128 dùng khóa 128 bit và xử lý khối 128 bit. Hai con số trùng nhau nên dễ nhầm vai trò.", "AES-128 uses a 128-bit key and processes 128-bit blocks. The matching numbers can obscure their different roles.") },
  { id: "block", branch: 0, title: t("Khối vẫn giữ nguyên", "Same block size"),
    text: t("AES-256 dùng khóa 256 bit nhưng khối vẫn dài 128 bit. AES-192 cũng có khối 128 bit.", "AES-256 uses a 256-bit key while its block remains 128 bits. AES-192 also has 128-bit blocks.") },
  { id: "vault", branch: 1, title: t("Tách quyền truy cập", "Separate permissions"),
    text: t("Dịch vụ được phép yêu cầu kho khóa thực hiện thao tác. Người chỉ đọc được ổ đĩa không tự động có quyền đó.", "The service can request operations from the vault. Reading the drive alone does not grant that permission.") },
  { id: "random", branch: 1, title: t("Ai tạo khóa?", "Who creates the key?"),
    text: t("Không dùng câu do người hoặc mô hình ngôn ngữ nghĩ ra làm khóa. Thư viện cần nguồn ngẫu nhiên phù hợp cho mật mã.", "Do not use a phrase invented by a person or language model as a key. The library needs cryptographically secure randomness.") },
  { id: "future", branch: 0, title: t("Chuẩn bị chuyển đổi", "Plan for migration"),
    text: t("Ghi riêng thuật toán mã hóa dữ liệu và cơ chế phân phối khóa. Khi chuẩn thay đổi, hai thành phần có thể cần lịch chuyển đổi khác nhau.", "Record data encryption and key distribution separately. As standards evolve, these components may need different migration schedules.") },
  { id: "restore", branch: 1, title: t("Diễn tập khôi phục", "Recovery rehearsal"),
    text: t("Thử khôi phục bằng tài khoản được cấp quyền. Nếu mất mọi bản khóa, bản sao lưu nguyên vẹn cũng có thể không đọc được.", "Rehearse restoration with an authorized account. Losing every key copy can leave even an intact backup unreadable.") },
] as const;

export const scene: SceneLesson = {
  id: 'keys-brute-force',
  entities: [
    { id: 'input', kind: 'generic', x: 90, y: 160, label: t("Bản sao lưu", "Backup") },
    { id: 'process', kind: 'device', x: 340, y: 160, label: t("Mã hóa", "Encryption") },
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

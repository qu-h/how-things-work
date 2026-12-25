import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const branches = [t("Bảng cố định", "Fixed table"), t("Đổi trạng thái", "State changes")] as const;

const frames = [
  { id: "courier", branch: 0, title: t("Thư qua tay người khác", "A letter in transit"),
    text: t("Người chuyển thư nhìn thấy ký hiệu bên ngoài. Người nhận cần biết quy tắc đã thống nhất để đọc thư.", "The courier sees the symbols on the page. The recipient needs the agreed rule to read the message.") },
  { id: "shift", branch: 0, title: t("Dịch ba vị trí", "Shift by three"),
    text: t("Với bảng A–Z và độ dịch 3, A thành D và Z quay vòng thành C. Hai chữ A cho DD.", "On A–Z with shift 3, A becomes D and Z wraps to C. Two A’s give DD.") },
  { id: "choices", branch: 0, title: t("Đếm độ dịch", "Counting shifts"),
    text: t("Bảng 26 chữ có 26 độ dịch khác nhau nếu tính cả 0. Bỏ trường hợp giữ nguyên còn 25.", "A 26-letter alphabet has 26 distinct shifts including zero. Excluding the unchanged alphabet leaves 25.") },
  { id: "table", branch: 0, title: t("Đổi cả bảng", "Rearranging the alphabet"),
    text: t("Có thể xếp lại bảng chữ theo một hoán vị bất kỳ. Mỗi chữ đầu vào vẫn có đúng một chữ đầu ra cố định.", "An arbitrary permutation can rearrange the alphabet. Each input letter still has one fixed output.") },
  { id: "repeat", branch: 0, title: t("Hai lần nhấn giống nhau", "Two identical presses"),
    text: t("Dù bảng phức tạp hơn, hai lần nhập cùng chữ vẫn cho cùng kết quả. Bảng không lưu vị trí trong thư.", "Even with a more complicated table, identical letters still produce identical outputs. The table stores no message position.") },
  { id: "keyword", branch: 1, title: t("Quy tắc theo vị trí", "A positional rule"),
    text: t("Trong mật mã Vigenère, mỗi vị trí của từ khóa chọn một độ dịch. Con trỏ chuyển sang vị trí kế tiếp sau mỗi chữ.", "In the Vigenère cipher each keyword position selects a shift. The pointer advances after each letter.") },
  { id: "cycle", branch: 1, title: t("Vòng lặp từ khóa", "Keyword cycle"),
    text: t("Với từ khóa ba chữ lặp lại, vị trí thứ tư dùng lại quy tắc đầu. Hai người cần đếm chữ theo cùng quy ước.", "With a repeating three-letter keyword, position four uses the first rule again. Both operators need the same counting convention.") },
  { id: "pad", branch: 1, title: t("Khóa dùng một lần", "One-time pad"),
    text: t("Khóa phải ngẫu nhiên đều, độc lập, bí mật, dài bằng thông điệp và chỉ dùng một lần. Phân phối khóa là gánh nặng lớn.", "The key must be uniform, independent, secret, as long as the message and used once. Distributing it is a major burden.") },
  { id: "rotor", branch: 1, title: t("Đèn trên máy Enigma", "Enigma lamps"),
    text: t("Khi nhấn phím, cơ cấu bước làm rôto chuyển động trước khi đèn sáng. Dòng điện đi qua các rôto tới bộ phản xạ rồi quay về.", "A keypress steps the rotor mechanism before a lamp lights. Current travels through the rotors to a reflector and back.") },
  { id: "operators", branch: 1, title: t("Hai máy ở xa nhau", "Two distant machines"),
    text: t("Hai nhân viên cần cùng cấu hình ban đầu và cùng nhịp bước. Bỏ sót một lần nhấn có thể khiến phần sau không đọc được.", "Operators need matching initial settings and stepping. A missed keypress can leave the rest unreadable.") },
  { id: "discipline", branch: 1, title: t("Vai trò của con người", "The human role"),
    text: t("Lịch sử Enigma cho thấy quy trình vận hành cũng ảnh hưởng đến an toàn. Phải bảo vệ tài liệu cấu hình như bảo vệ thiết bị.", "Enigma’s history shows that operating procedures affect security. Configuration sheets also need protection.") },
  { id: "compare", branch: 0, title: t("Trở lại bảng chữ", "Back to the table"),
    text: t("Bảng Caesar cho DD ở mọi vị trí khi nhập AA với độ dịch 3. Máy rôto cần thêm thông tin về trạng thái hiện tại.", "A Caesar table with shift 3 gives DD for AA anywhere. A rotor machine also needs its current state.") },
] as const;

export const scene: SceneLesson = {
  id: 'caesar-to-enigma',
  entities: [
    { id: 'input', kind: 'generic', x: 90, y: 160, label: t("Phím chữ", "Letter key") },
    { id: 'process', kind: 'device', x: 340, y: 160, label: t("Bộ mã hóa", "Encoder") },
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

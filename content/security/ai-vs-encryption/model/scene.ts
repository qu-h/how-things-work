import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

const stages = [
  {
    id: 'claim', route: ["0","1"],
    title: t("Tin nóng", "Breaking news"),
    body: t("Tòa soạn nhận tin rằng AI đọc được thư mã hóa. Hãy tách lời quảng cáo khỏi những gì người trình diễn đã cho xem.", "A newsroom hears that AI read encrypted mail. Separate the sales claim from what the presenter actually showed."),
  },
  {
    id: 'language', route: ["0","1"],
    title: t("Lời chào", "Greeting"),
    body: t("Biết đây là thư công việc, trợ lý đoán một lời chào quen thuộc. Gợi ý đến từ thể loại văn bản.", "Knowing this is business mail, the assistant predicts a familiar opening. The hint came from the genre."),
  },
  {
    id: 'sealed', route: ["1","2"],
    title: t("Phong bì kín", "Sealed envelope"),
    body: t("Mã hóa hiện đại dùng đúng cách nhằm che các mẫu trong nội dung. Địa chỉ trên phong bì vẫn có thể cho biết nơi nhận.", "Properly used modern encryption aims to hide content patterns. The address on an envelope can still reveal its destination."),
  },
  {
    id: 'guess', route: ["2","3"],
    title: t("Kiểm chứng", "Verification"),
    body: t("Người viết xác nhận lời chào nhưng phần thân thư khác hẳn. Hạ mức kết luận xuống một dự đoán đúng.", "The writer confirms the greeting but the body is entirely different. Narrow the finding to one correct prediction."),
  },
  {
    id: 'math', route: ["2","3"],
    title: t("Đổi loại bằng chứng", "Different evidence"),
    body: t("Dự đoán từ tiếp theo không chứng minh AI đã giải bài toán số học mà RSA dựa vào. Cần bằng chứng độc lập cho tuyên bố đó.", "Predicting the next word does not demonstrate a solution to the mathematics behind RSA. That claim needs independent evidence."),
  },
  {
    id: 'habits', route: ["1","4"],
    title: t("Thói quen", "Habits"),
    body: t("Con người hay dùng lại mật khẩu. Dùng trình quản lý mật khẩu để tạo giá trị riêng cho từng dịch vụ.", "People often reuse passwords. Use a password manager to generate a distinct value for each service."),
  },
  {
    id: 'software', route: ["3","5"],
    title: t("Phần mềm", "Software"),
    body: t("Ứng dụng có thể ghi nội dung thư vào nhật ký trước khi mã hóa. Rà soát nhật ký và hạn chế dữ liệu được ghi.", "An app might log a message before encrypting it. Review logging and minimize what gets recorded."),
  },
  {
    id: 'urgent', route: ["4","5"],
    title: t("Yêu cầu khẩn", "Urgent request"),
    body: t("Một giọng nói quen thuộc yêu cầu gửi tài liệu. Gọi lại qua số đã lưu và dùng passkey ở dịch vụ hỗ trợ.", "A familiar voice requests documents. Call back on a saved number and use passkeys where supported."),
  },
  {
    id: 'device', route: ["3","5"],
    title: t("Thiết bị", "Device"),
    body: t("Thiết bị vật lý có thể để lộ tín hiệu ngoài ý muốn. Ưu tiên thành phần đã qua đánh giá và cập nhật từ nhà cung cấp.", "Physical devices can emit unintended signals. Prefer evaluated components and vendor updates."),
  },
  {
    id: 'boundary', route: ["4","5"],
    title: t("Ranh giới", "Boundary"),
    body: t("Nếu người nhận tự chuyển tiếp thư đã mở, hãy xem lại quyền chia sẻ. Đổi thuật toán mã hóa không thu hồi được bản sao đó.", "If the recipient forwards an opened letter, review sharing permissions. Changing encryption cannot recall that copy."),
  },
  {
    id: 'editor', route: ["2","3"],
    title: t("Biên tập", "Editorial review"),
    body: t("Yêu cầu báo cáo nói rõ đầu vào, thông tin đã biết và kết quả được xác nhận độc lập. Không công bố thư riêng để minh họa.", "Ask the report to identify inputs, prior knowledge and independently confirmed findings. Keep private mail out of the story."),
  },
  {
    id: 'response', route: ["3","5"],
    title: t("Kế hoạch riêng", "Separate plans"),
    body: t("Tòa soạn sửa tiêu đề. Đội kỹ thuật bảo vệ tài khoản và tiếp tục lộ trình hậu lượng tử dựa trên vòng đời dữ liệu.", "The newsroom revises the headline. Engineers protect accounts and continue post-quantum planning based on data lifetime."),
  },
];

export const scene: SceneLesson = {
  id: 'ai-vs-encryption',
  entities: [
    { id: '0', kind: 'generic', label: t("Bản tin", "Headline"), x: 95, y: 80 },
    { id: '1', kind: 'generic', label: t("Mẫu dữ liệu", "Patterns"), x: 360, y: 80 },
    { id: '2', kind: 'generic', label: t("Bản mã", "Ciphertext"), x: 625, y: 80 },
    { id: '3', kind: 'generic', label: t("Bằng chứng", "Evidence"), x: 625, y: 245 },
    { id: '4', kind: 'generic', label: t("Con người", "People"), x: 360, y: 165 },
    { id: '5', kind: 'generic', label: t("Phòng vệ", "Defence"), x: 95, y: 245 },
  ],
  links: [["0","1"],["1","2"],["2","3"],["1","4"],["3","5"],["4","5"]],
  legend: { focus: t('Theo dõi', 'Trace') },
  metrics: [{ id: 'focus', label: t('Trọng tâm', 'Focus'), direction: 'neutral' }],
  steps: stages.map(({ id, route, title, body }) => ({
    id, title, chapter: t("AI có thể phá mã không?", "Can AI break encryption?"),
    body: [body], highlighted: route,
    changes: [t('~ ' + title.vi, '~ ' + title.en)],
    metrics: { focus: title },
    flows: [{ route, kind: 'focus', caption: title }],
  })),
};

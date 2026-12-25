import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

const stages = [
  {
    id: 'product', route: ["0","1"],
    title: t("Kiểm tra tích", "Check the product"),
    body: t("Có sẵn hai thừa số, ta dễ kiểm tra 3 × 5 = 15. Đây là ví dụ đồ chơi, hoàn toàn không an toàn.", "Given the factors, checking 3 × 5 = 15 is easy. This toy example is completely insecure."),
  },
  {
    id: 'repeat', route: ["1","2"],
    title: t("Hoa văn lặp", "Repeating motifs"),
    body: t("Chuyển mắt từ số 15 sang hoa văn tưởng tượng. Hai bông hoa giống nhau có thể nằm trong những dải lặp khác nhau.", "Shift from 15 to the imagined fabric. Matching flowers can belong to different repeats."),
  },
  {
    id: 'period', route: ["1","2"],
    title: t("Khoảng cách", "Spacing"),
    body: t("Biết chiều dài dải lặp cho ta thông tin về cấu trúc của cả tấm thảm. Trong ý tưởng của Shor, tìm chu kỳ giúp giải bài toán phân tích thành thừa số.", "The repeat length tells us about the whole fabric. In Shor’s idea, period finding helps solve factoring."),
  },
  {
    id: 'scale', route: ["0","1"],
    title: t("Đổi quy mô", "Change the scale"),
    body: t("Khi chỉ biết tích rất lớn của hai số nguyên tố lớn được chọn phù hợp, chưa có cách cổ điển hiệu quả nào được biết để tìm lại chúng nói chung.", "Given only a very large product of two suitably chosen large primes, no efficient general classical method is known for recovering them."),
  },
  {
    id: 'read', route: ["2","3"],
    title: t("Một lần đọc", "One reading"),
    body: t("Đo một hệ lượng tử chỉ cho một kết quả. Người quan sát không nhận được danh sách mọi khả năng.", "Measuring a quantum system gives one outcome. The observer gets no list of all possibilities."),
  },
  {
    id: 'waves', route: ["2","3"],
    title: t("Sóng gặp nhau", "Waves meet"),
    body: t("Như sóng nước có thể cộng hưởng hoặc triệt tiêu, giao thoa lượng tử có thể làm dấu hiệu của nhịp lặp nổi bật hơn.", "Like ripples reinforcing or cancelling each other, quantum interference can make signs of repetition stand out."),
  },
  {
    id: 'roles', route: ["3","4"],
    title: t("Hai vai trò", "Two roles"),
    body: t("Máy lượng tử cung cấp manh mối về cấu trúc. Máy cổ điển vẫn có vai trò xử lý và kiểm tra kết quả.", "The quantum device provides structural clues. Conventional computers still process and check results."),
  },
  {
    id: 'assumption', route: ["3","4"],
    title: t("Đổi giả định", "Changed assumption"),
    body: t("Với máy lượng tử đủ khả năng, Shor giải hiệu quả bài toán phân tích thành thừa số. Chỉ tăng độ dài khóa RSA không giải quyết thay đổi này về lâu dài.", "With a capable quantum device, Shor makes factoring efficient. Simply enlarging RSA keys does not address this long-term change."),
  },
  {
    id: 'exchange', route: ["3","4"],
    title: t("Cũng có rủi ro", "Also at risk"),
    body: t("Shor cũng giải hiệu quả bài toán logarit rời rạc trên máy phù hợp. Điều này ảnh hưởng đến Diffie–Hellman và các hệ đường cong elliptic thông dụng.", "Shor also makes discrete logarithms efficient on suitable hardware. This affects Diffie–Hellman and widely used elliptic curve systems."),
  },
  {
    id: 'scope', route: ["4","5"],
    title: t("Ngoài phạm vi", "Outside the scope"),
    body: t("AES dùng khóa đối xứng. Căn cứ để thay RSA ở đây không áp dụng trực tiếp cho AES.", "AES uses symmetric keys. The reason for replacing RSA here does not directly apply to AES."),
  },
  {
    id: 'archive', route: ["4","5"],
    title: t("Thư lưu trữ", "Archived mail"),
    body: t("Một thư cần giữ kín lâu có thể bị lưu lại hôm nay. Xem xét vòng đời bí mật trước khi chờ phần cứng mới.", "A message needing long confidentiality could be recorded today. Consider its secrecy lifetime before waiting for new hardware."),
  },
  {
    id: 'plan', route: ["4","5"],
    title: t("Chọn theo vai trò", "Choose by role"),
    body: t("Kiểm kê dịch vụ. Đánh giá ML-KEM để thiết lập bí mật chung và ML-DSA để ký. Thử khả năng tương thích trước khi chuyển đổi.", "Inventory services. Evaluate ML-KEM for shared secret establishment and ML-DSA for signatures. Test interoperability before switching."),
  },
];

export const scene: SceneLesson = {
  id: 'shor',
  entities: [
    { id: '0', kind: 'generic', label: t("3 × 5", "3 × 5"), x: 95, y: 80 },
    { id: '1', kind: 'generic', label: t("15", "15"), x: 360, y: 80 },
    { id: '2', kind: 'generic', label: t("Nhịp lặp", "Period"), x: 625, y: 80 },
    { id: '3', kind: 'generic', label: t("Máy lượng tử", "Quantum device"), x: 625, y: 245 },
    { id: '4', kind: 'generic', label: t("Khóa công khai", "Public key"), x: 360, y: 245 },
    { id: '5', kind: 'generic', label: t("Chuyển đổi", "Migration"), x: 95, y: 245 },
  ],
  links: [["0","1"],["1","2"],["2","3"],["3","4"],["4","5"]],
  legend: { focus: t('Theo dõi', 'Trace') },
  metrics: [{ id: 'focus', label: t('Trọng tâm', 'Focus'), direction: 'neutral' }],
  steps: stages.map(({ id, route, title, body }) => ({
    id, title, chapter: t("Thuật toán Shor và khóa công khai", "Shor’s algorithm and public keys"),
    body: [body], highlighted: route,
    changes: [t('~ ' + title.vi, '~ ' + title.en)],
    metrics: { focus: title },
    flows: [{ route, kind: 'focus', caption: title }],
  })),
};

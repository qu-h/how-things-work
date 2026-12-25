import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const stages = [
  {
    id: "copy",
    route: ["0","1"],
    title: {"vi":"Bản sao ngoài hệ thống","en":"An external copy"},
    state: {"vi":"Bản mã","en":"Ciphertext"},
    body: {"vi":"Hồ sơ đi qua mạng dưới dạng bản mã. Phân biệt khả năng giữ một bản sao với quyền đọc nội dung.","en":"A record crosses the network as ciphertext. Distinguish possession of a copy from access to its contents."},
  },
  {
    id: "later",
    route: ["1","2"],
    title: {"vi":"Hai thời điểm","en":"Two moments"},
    state: {"vi":"Chưa đọc được","en":"Unreadable now"},
    body: {"vi":"Bản sao tồn tại sau khi phiên kết thúc. Đánh dấu lúc gửi và lúc rủi ro có thể thay đổi.","en":"The copy outlives the session. Mark the transfer and the later point when risk might change."},
  },
  {
    id: "context",
    route: ["1","2"],
    title: {"vi":"Thông tin đi kèm","en":"Session context"},
    state: {"vi":"Tùy giao thức","en":"Protocol dependent"},
    body: {"vi":"Rủi ro phụ thuộc cách phiên thiết lập khóa và thông tin còn lưu. Không thể suy ra mọi bản mã đều sẽ đọc được.","en":"Risk depends on session key establishment and retained information. Future readability is never automatic."},
  },
  {
    id: "storage",
    route: ["1","2"],
    title: {"vi":"Thời gian lưu","en":"Retention"},
    state: {"vi":"Ngoài kiểm soát","en":"Outside control"},
    body: {"vi":"Xóa nhật ký nội bộ không xóa bản sao bên ngoài. Xác định phần nào bệnh viện còn kiểm soát.","en":"Deleting internal logs leaves external copies intact. Identify what the hospital still controls."},
  },
  {
    id: "policy",
    route: ["2","3"],
    title: {"vi":"Lập danh mục","en":"Build an inventory"},
    state: {"vi":"Đang rà soát","en":"Under review"},
    body: {"vi":"Nhóm an toàn ghi chủ sở hữu, đường truyền và thời hạn giữ kín. Tìm trường còn thiếu trước khi xếp ưu tiên.","en":"The security team records owners, transport paths and confidentiality lifetimes. Find missing fields before ranking priorities."},
  },
  {
    id: "life",
    route: ["2","3"],
    title: {"vi":"Tuổi thọ bí mật","en":"Secret lifetime"},
    state: {"vi":"10 năm","en":"10 years"},
    body: {"vi":"So sánh hồ sơ bệnh án với lịch trực công bố tuần tới. Chọn dữ liệu còn nhạy cảm lâu hơn.","en":"Compare a medical record with a rota published next week. Choose the longer-lived secret."},
  },
  {
    id: "window",
    route: ["2","3"],
    title: {"vi":"Cửa sổ chuyển đổi","en":"Migration window"},
    state: {"vi":"Thiếu 2 năm","en":"2-year shortfall"},
    body: {"vi":"Cộng 10 năm giữ kín với 4 năm chuyển đổi. Tổng 14 vượt mốc giả định 12 năm nên cần ưu tiên đường truyền này.","en":"Add 10 years of secrecy to 4 years of migration. The total of 14 exceeds the assumed horizon of 12, so prioritize this path."},
  },
  {
    id: "hybrid",
    route: ["3","4"],
    title: {"vi":"Trao đổi khóa lai","en":"Hybrid exchange"},
    state: {"vi":"Phiên mới","en":"New sessions"},
    body: {"vi":"Hai đầu dùng giao thức lai đã được thẩm định, kết hợp thành phần truyền thống và hậu lượng tử. Xác định phiên nào được hưởng lợi.","en":"Both endpoints use a reviewed hybrid protocol combining traditional and post-quantum components. Identify which sessions benefit."},
  },
  {
    id: "verify",
    route: ["0","4"],
    title: {"vi":"Kiểm tra thực tế","en":"Verify deployment"},
    state: {"vi":"Đã thương lượng","en":"Negotiated"},
    body: {"vi":"Đối chiếu cấu hình dự kiến với chế độ hai đầu thực sự chọn. Ghi riêng các máy khách còn dùng chế độ cũ.","en":"Compare intended settings with the mode actually negotiated. Record clients still using the old mode separately."},
  },
  {
    id: "sign",
    route: ["3","4"],
    title: {"vi":"Chữ ký có lịch riêng","en":"Signature timelines"},
    state: {"vi":"Xác thực","en":"Authentication"},
    body: {"vi":"Chữ ký bảo vệ tính xác thực của bản cập nhật. Lập lịch thay khóa xác minh cho thiết bị có vòng đời dài.","en":"Signatures authenticate updates. Schedule verification key changes for long-lived devices."},
  },
  {
    id: "deadline",
    route: ["3","4"],
    title: {"vi":"Mốc nghiệm thu","en":"Acceptance date"},
    state: {"vi":"Có người phụ trách","en":"Owner assigned"},
    body: {"vi":"Giao chủ dịch vụ thời hạn thử tương thích và kiểm tra phiên mới. Ghi lại ngoại lệ cùng ngày rà soát.","en":"Give the service owner a deadline for compatibility trials and new-session checks. Log exceptions with review dates."},
  },
  {
    id: "review",
    route: ["2","4"],
    title: {"vi":"Kiểm tra phần còn lại","en":"Review residual risk"},
    state: {"vi":"Bản cũ còn đó","en":"Old copies remain"},
    body: {"vi":"Quay lại bản sao đầu tiên. Phân biệt rủi ro còn lại của dữ liệu cũ với mức bảo vệ của lần gửi tiếp theo.","en":"Return to the first copy. Separate residual risk to old records from protection on the next transfer."},
  },
];

export const scene: SceneLesson = {
  id: 'harvest-now',
  entities: [
    { id: '0', kind: 'generic', label: {vi: "Bệnh viện",en: "Hospital"}, x: 90, y: 80 },
    { id: '1', kind: 'generic', label: {vi: "Đường truyền",en: "Transport"}, x: 360, y: 80 },
    { id: '2', kind: 'generic', label: {vi: "Bản sao",en: "Copy"}, x: 630, y: 80 },
    { id: '3', kind: 'generic', label: {vi: "Rà soát",en: "Review"}, x: 630, y: 245 },
    { id: '4', kind: 'generic', label: {vi: "Phiên mới",en: "New session"}, x: 220, y: 245 },
  ],
  links: [["0","1"],["1","2"],["2","3"],["3","4"],["0","4"],["2","4"]],
  legend: { focus: { vi: 'Theo dõi', en: 'Trace' } },
  metrics: [{ id: 'state', label: { vi: 'Trọng tâm', en: 'Focus' }, direction: 'neutral' }],
  steps: stages.map(({ id, title, route, state, body }) => ({
    id, title, chapter: {vi: "Thu thập hôm nay, giải mã về sau",en: "Harvest Now, Decrypt Later"},
    body: [body], highlighted: route,
    changes: [{ vi: '~ ' + state.vi, en: '~ ' + state.en }],
    metrics: { state },
    flows: [{ route, kind: 'focus', caption: title }],
  })),
};

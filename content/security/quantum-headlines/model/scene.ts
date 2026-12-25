import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const stages = [
  {
    id: "claim",
    route: ["0","1"],
    title: {"vi":"Tiêu đề gây sốc","en":"A startling claim"},
    state: {"vi":"Tin ban đầu","en":"Initial report"},
    body: {"vi":"Một tiêu đề tuyên bố RSA đã thất thủ. Tìm báo cáo gốc trước khi chia sẻ.","en":"A headline declares RSA broken. Locate the underlying report before sharing."},
  },
  {
    id: "forecast",
    route: ["1","2"],
    title: {"vi":"Con số dự kiến","en":"Projected figures"},
    state: {"vi":"Dự báo","en":"Projection"},
    body: {"vi":"Tác giả viết “nếu có thiết bị phù hợp”. Đánh dấu điều kiện mà tiêu đề đã bỏ qua.","en":"The authors say “given suitable hardware”. Mark the condition the headline dropped."},
  },
  {
    id: "device",
    route: ["1","2"],
    title: {"vi":"Thiết bị nào?","en":"Which device?"},
    state: {"vi":"Thử nghiệm","en":"Experiment"},
    body: {"vi":"Báo cáo mô tả máy ủ lượng tử. Ghi đúng loại thiết bị để tránh quy kết cho mọi máy lượng tử.","en":"The report describes a quantum annealer. Record the device type to avoid generalizing to every quantum machine."},
  },
  {
    id: "units",
    route: ["1","2"],
    title: {"vi":"Đọc đơn vị","en":"Check units"},
    state: {"vi":"Đơn vị","en":"Units"},
    body: {"vi":"Một cột ghi bit dữ liệu, cột kia ghi qubit phần cứng. Giải thích vì sao không thể cộng hai cột.","en":"One column counts data bits and another counts hardware qubits. Explain why their sum has no useful meaning."},
  },
  {
    id: "scope",
    route: ["2","3"],
    title: {"vi":"Giới hạn mẫu","en":"Sample limits"},
    state: {"vi":"Một mẫu","en":"One sample"},
    body: {"vi":"Nhóm chỉ công bố một trường hợp. Thu hẹp câu kết luận cho đúng mẫu đã quan sát.","en":"The team published one case. Narrow the conclusion to the observed sample."},
  },
  {
    id: "selection",
    route: ["1","2"],
    title: {"vi":"Chọn trước dữ liệu","en":"Preselected data"},
    state: {"vi":"Mẫu chọn sẵn","en":"Selected case"},
    body: {"vi":"Người trình diễn đã biết kết quả khi chuẩn bị ví dụ. Tìm bằng chứng về một lần đánh giá độc lập.","en":"The presenter knew the outcome while preparing the example. Look for an independent evaluation."},
  },
  {
    id: "credit",
    route: ["1","2"],
    title: {"vi":"Ai làm phần nào?","en":"Who did what?"},
    state: {"vi":"Phân công","en":"Attribution"},
    body: {"vi":"Một máy tính thông thường xử lý phần lớn dữ liệu. Chỉ ra công việc thực sự được giao cho thiết bị lượng tử.","en":"A conventional computer processed most of the data. Identify the work actually assigned to the quantum device."},
  },
  {
    id: "rumor",
    route: ["0","1"],
    title: {"vi":"Tin đồn về AI","en":"An AI rumor"},
    state: {"vi":"Chưa xác minh","en":"Unverified"},
    body: {"vi":"Ba trang cùng dẫn một ảnh chụp màn hình. Đếm số nguồn độc lập có dữ liệu gốc.","en":"Three sites quote one screenshot. Count independent sources with original data."},
  },
  {
    id: "check",
    route: ["1","2"],
    title: {"vi":"Năm câu hỏi","en":"Five questions"},
    state: {"vi":"Đối chiếu","en":"Cross-check"},
    body: {"vi":"Ai đo? Đo gì? Trên thiết bị nào? Với mẫu nào? Ai đã tái lập? Ghi rõ mục còn thiếu.","en":"Who measured what, on which device, with which sample, and who replicated it? Mark any gaps."},
  },
  {
    id: "repeat",
    route: ["2","3"],
    title: {"vi":"Kết quả tái lập","en":"Replicated result"},
    state: {"vi":"Đã tái lập","en":"Replicated"},
    body: {"vi":"Một nhóm khác công bố bảng đo cùng hiện tượng trong điều kiện tương tự. Chỉ xác nhận hiện tượng đó.","en":"Another team publishes measurements of the same effect under similar conditions. Confirm only that effect."},
  },
  {
    id: "plan",
    route: ["2","4"],
    title: {"vi":"Chuẩn bị chuyển đổi","en":"Prepare migration"},
    state: {"vi":"Kiểm kê","en":"Inventory"},
    body: {"vi":"Dù tin đồn chưa được xác minh, nhóm vận hành vẫn có thể lập danh sách dịch vụ dùng mật mã khóa công khai.","en":"Even with the rumor unresolved, operators can inventory services using public-key cryptography."},
  },
  {
    id: "report",
    route: ["3","4"],
    title: {"vi":"Viết lại bản tin","en":"Rewrite the story"},
    state: {"vi":"Kết luận","en":"Conclusion"},
    body: {"vi":"Tách điều đã đo, điều còn chưa biết và việc cần làm. Giao người phụ trách cập nhật khi có nguồn mới.","en":"Separate findings, unknowns and actions. Assign someone to update the report when new evidence appears."},
  },
];

export const scene: SceneLesson = {
  id: 'quantum-headlines',
  entities: [
    { id: '0', kind: 'generic', label: {vi: "Bản tin",en: "Story"}, x: 90, y: 80 },
    { id: '1', kind: 'generic', label: {vi: "Nguồn gốc",en: "Source"}, x: 360, y: 80 },
    { id: '2', kind: 'generic', label: {vi: "Bằng chứng",en: "Evidence"}, x: 630, y: 80 },
    { id: '3', kind: 'generic', label: {vi: "Phạm vi",en: "Scope"}, x: 630, y: 245 },
    { id: '4', kind: 'generic', label: {vi: "Hành động",en: "Action"}, x: 220, y: 245 },
  ],
  links: [["0","1"],["1","2"],["2","3"],["2","4"],["3","4"]],
  legend: { focus: { vi: 'Theo dõi', en: 'Trace' } },
  metrics: [{ id: 'state', label: { vi: 'Trọng tâm', en: 'Focus' }, direction: 'neutral' }],
  steps: stages.map(({ id, title, route, state, body }) => ({
    id, title, chapter: {vi: "Đọc tin về máy tính lượng tử",en: "Reading quantum headlines"},
    body: [body], highlighted: route,
    changes: [{ vi: '~ ' + state.vi, en: '~ ' + state.en }],
    metrics: { state },
    flows: [{ route, kind: 'focus', caption: title }],
  })),
};

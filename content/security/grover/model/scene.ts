import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

const stages = [
  {
    id: 'cabinet', route: ["0","1"],
    title: t("Tủ không nhãn", "Unlabelled cabinet"),
    body: t("Mỗi ô có vẻ như nhau. Nhìn bên ngoài không giúp chọn ô chứa vé.", "Every drawer looks alike. The outside offers no clue about the ticket."),
  },
  {
    id: 'equal', route: ["0","1"],
    title: t("Ánh sáng đều", "Even lighting"),
    body: t("Hãy tưởng tượng mọi ô sáng như nhau. Ban đầu không ô nào có lợi thế khi quan sát.", "Imagine equal light on every drawer. Initially none has an advantage when observed."),
  },
  {
    id: 'hidden', route: ["1","2"],
    title: t("Dấu hiệu ẩn", "Hidden distinction"),
    body: t("Bộ kiểm tra lý tưởng có thể phân biệt vé đúng. Dấu hiệu lượng tử này chưa phải là nhãn đọc được trên ngăn tủ.", "An ideal check can distinguish the winning ticket. That quantum distinction is still invisible as a drawer label."),
  },
  {
    id: 'contrast', route: ["1","2"],
    title: t("Tăng tương phản", "Growing contrast"),
    body: t("Giao thoa có thể làm khả năng quan sát ô đúng tăng lên. Hãy hình dung ánh sáng tập trung dần vào một ô.", "Interference can raise the chance of observing the right drawer. Picture light gathering on one drawer."),
  },
  {
    id: 'peak', route: ["2","3"],
    title: t("Điểm sáng", "Bright spot"),
    body: t("Ô sáng dễ xuất hiện hơn trong phép đo. Một lần đọc vẫn chỉ cho một kết quả.", "The bright drawer is more likely to appear in a measurement. A reading still yields just one outcome."),
  },
  {
    id: 'overshoot', route: ["2","3"],
    title: t("Quá đà", "Overshoot"),
    body: t("Độ sáng có thể giảm trở lại. Kéo dài quá trình không đảm bảo tăng cơ hội thấy vé.", "Brightness can fade again. Extending the process need not improve the chance of seeing the ticket."),
  },
  {
    id: 'growth', route: ["3","4"],
    title: t("Đếm lần hỏi", "Counting queries"),
    body: t("Với một vé đúng, số lần hỏi lý tưởng tăng theo căn bậc hai của số ô. Đó là quy luật tăng trưởng, chưa phải thời lượng.", "For one winning ticket, ideal queries grow with the square root of the drawer count. This describes growth, without giving a duration."),
  },
  {
    id: 'duration', route: ["3","4"],
    title: t("Đồng hồ", "Clock time"),
    body: t("Các phép tính phụ thuộc vào kết quả xử lý trước đó. Muốn biết thời gian còn phải biết chi phí của từng phép tính.", "Computations depend on earlier processing. Timing also requires knowing the cost of each operation."),
  },
  {
    id: 'parallel', route: ["3","4"],
    title: t("Nhiều máy", "More devices"),
    body: t("Chia tủ thành các phần nhỏ làm thay đổi kích thước từng phần. Không thể mặc định số máy tăng bao nhiêu thì thời gian giảm bấy nhiêu.", "Partitioning the cabinet changes each part’s size. A proportional drop in elapsed time cannot be assumed from the device count."),
  },
  {
    id: 'margin', route: ["4","5"],
    title: t("Dự phòng", "Extra margin"),
    body: t("Trong mô hình truy vấn lý tưởng, tăng gấp đôi số bit khóa ngẫu nhiên bù lại lợi thế căn bậc hai về bậc tăng trưởng. AES-256 là lựa chọn có thêm dự phòng.", "In the ideal query model, doubling random key length in bits offsets the square-root advantage in growth rate. AES-256 offers additional margin."),
  },
  {
    id: 'boundary', route: ["3","4"],
    title: t("Đổi câu hỏi", "Change the question"),
    body: t("Tìm một vé đã định khác với tìm hai vé giống nhau. Không chuyển kết luận sang mọi bài toán về hàm băm.", "Finding a designated ticket differs from finding any matching pair. Avoid extending the conclusion to every hash problem."),
  },
  {
    id: 'decision', route: ["4","5"],
    title: t("Xem lại dịch vụ", "Review the service"),
    body: t("Kiểm tra cách tạo và lưu khóa AES. Đánh giá riêng cơ chế khóa công khai dùng để thiết lập phiên.", "Review how AES keys are generated and stored. Assess the public-key mechanism used for session establishment separately."),
  },
];

export const scene: SceneLesson = {
  id: 'grover',
  entities: [
    { id: '0', kind: 'generic', label: t("Tủ kín", "Cabinet"), x: 95, y: 80 },
    { id: '1', kind: 'generic', label: t("Các ô", "Drawers"), x: 360, y: 80 },
    { id: '2', kind: 'generic', label: t("Ô nổi bật", "Bright drawer"), x: 625, y: 80 },
    { id: '3', kind: 'generic', label: t("Phép đo", "Measurement"), x: 625, y: 245 },
    { id: '4', kind: 'generic', label: t("Chi phí", "Cost"), x: 360, y: 245 },
    { id: '5', kind: 'generic', label: t("AES-256", "AES-256"), x: 95, y: 245 },
  ],
  links: [["0","1"],["1","2"],["2","3"],["3","4"],["4","5"]],
  legend: { focus: t('Theo dõi', 'Trace') },
  metrics: [{ id: 'focus', label: t('Trọng tâm', 'Focus'), direction: 'neutral' }],
  steps: stages.map(({ id, route, title, body }) => ({
    id, title, chapter: t("Thuật toán Grover và khóa đối xứng", "Grover’s algorithm and symmetric keys"),
    body: [body], highlighted: route,
    changes: [t('~ ' + title.vi, '~ ' + title.en)],
    metrics: { focus: title },
    flows: [{ route, kind: 'focus', caption: title }],
  })),
};

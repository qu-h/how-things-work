# 0043 — Đồ thị và dòng thời gian cho bài học theo bước

Trạng thái đề xuất · S03 · worker3

## Bối cảnh

Các bài DNS, TLS và khóa công khai cần mô tả luồng thông điệp. Người học cần
xem lại từng bước và đọc diễn giải khi không thể theo dõi hình vẽ.

## Quyết định

Các view nhập các thành phần từ `@htw/renderer-graph`. View cung cấp hàm khởi
tạo ổn định trả về một `StepBasedModel` mới đã khởi tạo. Gọi
`useStepTimeline(factory, lastStep, dt)` một lần cho mỗi mô phỏng. Bước đầu là
0, bước cuối tính cả `lastStep`, khoảng cách mặc định là một giây. Hook dùng
`useSimulation` của renderer-2d để quản lý vòng đời, snapshot và phát lại.

Khi session còn null, chờ khởi tạo. View đồng bộ tham số từ shell bằng
`session.setParameters` khi tham số thay đổi. Truyền session và locale vào
`StepTimeline` để dùng PlaybackControls và thanh tua. Sau khi thay tham số,
chỉ có thể tua về mốc mới. Đặt lại đưa mô hình về bước 0.

- `GraphRenderer` dùng React Flow 13 và nhập CSS từ `@xyflow/react/style.css`.
  View cung cấp tọa độ, nhãn, mô tả và danh sách bước đã dịch. Mỗi phần tử
  `steps[session.position]` có `text` và có thể có `activeEdges` chứa ID cạnh.
  Chế độ mặc định chỉ đọc. Chế độ interactive cho phép kéo khung nhìn, thu
  phóng và gọi `onNodeActivate` bằng chuột, Enter hoặc phím cách.
- `SequenceDiagram` dùng SVG với các đường sống theo thứ tự participants.
  Mỗi thông điệp có from, to, label và step. Có thể gắn nhiều thông điệp
  vào cùng một bước. Cả hai hình nhận `currentStep={session.position}`.

## Hệ quả

View quyết định bố cục và nội dung. Renderer không chỉnh sửa cấu trúc mô hình.
Cả hai hình luôn có danh sách văn bản đánh dấu bước hiện tại. Sơ đồ tuần tự
rộng có thể cuộn ngang. Kiểm thử jsdom xác minh điều khiển và diễn giải,
còn kích thước thực tế và đường nối cần được kiểm tra trên trình duyệt.

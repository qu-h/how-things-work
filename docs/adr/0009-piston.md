# 0009 — Cơ cấu tay quay và con trượt

Bài piston tải React Three Fiber qua mục riêng trong registry. Mô hình TypeScript tính tọa độ theo mm. Một bước tương ứng 1°, thời gian mỗi bước bằng 1/(6 × rpm) giây. Đổi tham số bắt đầu lại từ 0°.

Canvas dùng frameloop demand. React Three Fiber quản lý vòng đời hình học, vật liệu và WebGL renderer. View gỡ bộ nghe mất ngữ cảnh khi tháo, còn useSimulation dừng vòng phát. Khi thiếu hoặc mất WebGL 2, SVG dùng cùng trạng thái và điều khiển. Kéo để xoay hoặc dùng các nút xoay và thu phóng bằng bàn phím.

Tất cả hình khối và sơ đồ do dự án tự dựng. Không nhập tài sản bên ngoài. Chưa đo hiệu năng trên thiết bị thực.

# 0022 — Bộ giải mạch dùng chung

Ngày 2026-12-24 · Đề xuất cho V01

## Bối cảnh

Các bài Điện tử kết hợp nguồn, tải, tiếp giáp bán dẫn và cảm biến theo nhiều cách. Viết công thức riêng cho từng cấu hình dễ làm khác quy ước chiều dòng và mất tính nhất quán khi thay đổi tải.

## Quyết định

Dùng phân tích nút sửa đổi (MNA) trong TypeScript thuần. Mỗi nhánh có một ẩn dòng để đo cả dòng qua dây và nguồn áp lý tưởng. Khử Gauss chọn phần tử trụ theo cột. Tuyến tính hóa tiếp giáp Shockley bằng Newton có giảm bước, dùng mô hình từng đoạn cho BJT và giới hạn đầu ra op-amp. Tụ dùng Euler lùi với dt cố định và điện áp cũ do model giữ.

Giới hạn mặc định 100 vòng lặp. Với mạch bán dẫn, mỗi lần cập nhật thay đổi tối đa 1 V tại mỗi nút. So sánh thay đổi của mọi ẩn với 10⁻¹⁰ × (1 + độ lớn ẩn mới). Khi hệ suy biến hoặc hết lượt, trả về converged bằng false. Không thêm đường rò giả để che nút trôi.

## Hệ quả

Ma trận đặc có chi phí tính toán bậc ba theo số ẩn, phù hợp với sơ đồ nhỏ trong bài học. Euler lùi làm suy giảm biến thiên nhanh. Hồi tiếp dương có thể có nhiều nghiệm và mạch dao động cần trạng thái bổ sung. Model quản lý snapshot và kiểm tra hội tụ trước khi công bố số đo. Renderer chỉ vẽ kết quả. Xem [API và ví dụ](../CIRCUIT_SOLVER.md).

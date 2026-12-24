# 0044 — Mô phỏng hành vi sketch Uno bằng TypeScript

Ngày 2026-12-24. Trạng thái đề xuất.

## Bối cảnh

Brief Arduino chứa mã C++ để học viên đọc. Bài học cần chạy, tạm dừng, lùi bước và đồng bộ chân với dòng mã. Mã nguồn bên ngoài là dữ liệu không tin cậy.

## Quyết định

Mỗi bài cung cấp máy trạng thái TypeScript xác định cho `createSketch`. Đồng hồ tăng 50 ms mỗi bước, khớp độ chia nhỏ nhất của Blink. Hàm setup khởi tạo bo và bộ nhớ, loop cập nhật theo mốc thời gian. Bài tự ánh xạ trạng thái sang dòng mã. React chỉ hiển thị chuỗi dưới dạng văn bản và chuyển thao tác cho session.

Snapshot lưu tham số phẳng và số bước. Khôi phục bằng cách chạy lại từ setup. Mỗi lần chạy mới có Uno và bộ đệm Serial riêng. Chi tiết ở [hướng dẫn Arduino](../ARDUINO_LESSONS.md).

## Hệ quả

Kiểm thử được từng mốc mà không phụ thuộc tốc độ trình duyệt. Tua lùi có chi phí tuyến tính theo số bước đích. Không dùng thời gian hệ thống, ngẫu nhiên không có seed hoặc trạng thái ngoài máy mô phỏng. Các hiệu ứng nhanh hơn 50 ms cần công thức tổng hợp như độ sáng trung bình PWM. Không mô phỏng lệnh AVR, thời gian truyền USB hay đáp ứng điện thực của linh kiện. Khi sửa chuỗi mã phải kiểm tra lại số dòng được tô.

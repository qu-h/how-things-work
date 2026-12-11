# ADR 0041 · Giao diện sáng và tối

**Trạng thái:** Accepted

## Bối cảnh

Bản xuất tĩnh cần khôi phục giao diện đã chọn trước lần vẽ đầu tiên. Lựa chọn giao diện chỉ thuộc trình duyệt.

## Quyết định

Dùng lớp `.dark` trên `html` cho token CSS và biến thể Tailwind. Script đồng bộ nhỏ trong `head` đọc khóa `htw.theme.v1` của localStorage và gán lớp trước khi nội dung hiển thị. Khi chưa có lựa chọn hợp lệ, dùng `prefers-color-scheme`. ThemeToggle cập nhật lớp ngay và lưu lựa chọn. Nếu trình duyệt chặn ghi localStorage, lựa chọn dùng được trong tài liệu hiện tại.

Snapshot mặc định phục vụ hydration, còn CSS hiển thị biểu tượng theo lớp đã gán. Giới hạn `suppressHydrationWarning` ở phần tử HTML mà script cập nhật. Giá trị `color-scheme` giúp các điều khiển gốc theo giao diện.

## Hệ quả

Đọc và lưu lựa chọn diễn ra tại trình duyệt. Nếu cấu hình CSP cho máy chủ tĩnh, cho phép script khởi tạo qua hash của nội dung script. Khi JavaScript tắt, trang học dùng token sáng mặc định.
